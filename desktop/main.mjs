// Antennaut for the desktop: a window on antennaut.com. The site's service worker keeps the whole app offline after the
// first run, so this shell only adds what a browser tab gets from Chrome's own dialogs: picking a USB, serial, HID or
// Bluetooth device, and the microphone. Everything else is the web app as it ships.
import { app, BrowserWindow, dialog, session, shell } from "electron";
import { fileURLToPath } from "node:url";

const HOME = "https://antennaut.com";
const ours = (url) => { try { return new URL(url).origin === HOME; } catch { return false; } };

// One window: a second launch focuses it.
if (!app.requestSingleInstanceLock()) app.quit();

/** Native list of the devices the page asked for (the request's filters are already applied); null: cancelled. */
async function choose(win, kind, items, label) {
  if (!items.length) { await dialog.showMessageBox(win, { type: "info", message: `No ${kind} found`, detail: "Plug it in and try again." }); return null; }
  const { response } = await dialog.showMessageBox(win, { type: "question", message: `Connect a ${kind}`, buttons: [...items.map(label), "Cancel"], cancelId: items.length, noLink: true });
  return response < items.length ? items[response] : null;
}

function grants(ses, win) {
  // Our own origin may use devices, the microphone and notifications; nothing else gets any.
  ses.setPermissionCheckHandler((_wc, _perm, origin) => ours(origin));
  ses.setPermissionRequestHandler((wc, _perm, done) => done(ours(wc.getURL())));
  // A device picked once stays usable (navigator.usb.getDevices() and the like), as in Chrome.
  ses.setDevicePermissionHandler((d) => ours(d.origin));
  const name = (d) => d.productName || d.displayName || d.portName || `${d.vendorId}:${d.productId}`;
  ses.on("select-usb-device", (e, d, done) => { e.preventDefault(); choose(win, "USB device", d.deviceList, name).then((x) => done(x?.deviceId)); });
  ses.on("select-hid-device", (e, d, done) => { e.preventDefault(); choose(win, "HID device", d.deviceList, name).then((x) => done(x?.deviceId)); });
  ses.on("select-serial-port", (e, ports, _wc, done) => { e.preventDefault(); choose(win, "serial port", ports, name).then((x) => done(x?.portId ?? "")); });
  // Bluetooth devices arrive while the scan runs: list what was found after a few seconds.
  let scan = null;
  win.webContents.on("select-bluetooth-device", (e, list, done) => {
    e.preventDefault();
    if (scan) { scan.list = list; return; }
    scan = { list };
    setTimeout(() => { const { list: found } = scan; scan = null; choose(win, "Bluetooth device", found, (d) => d.deviceName || d.deviceId).then((x) => done(x?.deviceId ?? "")); }, 4000);
  });
}

function open() {
  const win = new BrowserWindow({
    width: 1400, height: 900, minWidth: 360, minHeight: 500, title: "Antennaut", backgroundColor: "#0e0f11", autoHideMenuBar: true,
    icon: fileURLToPath(new URL("build/icon.png", import.meta.url)),
    webPreferences: { contextIsolation: true, sandbox: true },
  });
  grants(session.defaultSession, win);
  // Links that leave the app open in the browser.
  win.webContents.setWindowOpenHandler(({ url }) => { if (!ours(url)) shell.openExternal(url); return { action: ours(url) ? "allow" : "deny" }; });
  win.webContents.on("will-navigate", (e, url) => { if (!ours(url)) { e.preventDefault(); shell.openExternal(url); } });
  win.loadURL(HOME);
  return win;
}

app.whenReady().then(() => {
  let win = open();
  app.on("second-instance", () => { if (win.isMinimized()) win.restore(); win.focus(); });
  app.on("activate", () => { if (!BrowserWindow.getAllWindows().length) win = open(); });
});
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
