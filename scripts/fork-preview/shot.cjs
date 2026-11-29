// Render page.html in a hidden Electron window and save a screenshot.
//   electron shot.cjs <out.png> [light|dark]
const { app, BrowserWindow } = require('electron');
const { writeFileSync } = require('node:fs');
const { join } = require('node:path');
const [out, theme = 'light', variant = '', page = 'page.html'] = process.argv.slice(2).filter(a => !a.startsWith('--') && !a.endsWith('.cjs'));
app.disableHardwareAcceleration();
app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false, width: 1000, height: 800, webPreferences: { offscreen: false } });
  await win.loadFile(join(__dirname, page), { query: { theme, variant } });
  for (let i = 0; i < 100; i++) {
    if (await win.webContents.executeJavaScript('document.body.dataset.ready === "1"')) break;
    await new Promise(r => setTimeout(r, 100));
  }
  await new Promise(r => setTimeout(r, 400));
  const h = await win.webContents.executeJavaScript('Math.ceil(document.querySelector(".app-container").getBoundingClientRect().height)');
  win.setContentSize(1000, Math.min(h, 4000));
  await new Promise(r => setTimeout(r, 300));
  const image = await win.webContents.capturePage();
  writeFileSync(out, image.toPNG());
  console.log('saved', out, image.getSize());
  app.quit();
});
