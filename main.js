const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

function getBridgeFile() {
  const dir = path.join(app.getPath('appData'), 'StudySparkBridge');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, 'sync.json');
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 840,
    title: 'StudyDesk — 14-Day Pharmacy Marathon',
    backgroundColor: '#F5F0E8',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });
  const menu = Menu.buildFromTemplate([
    { label: '🏠 Home', click: () => win.loadFile('index.html') },
    { label: '⬅ Back', click: () => { if (win.webContents.canGoBack()) win.webContents.goBack(); } },
    { label: '↻ Reload', click: () => win.webContents.reload() }
  ]);
  Menu.setApplicationMenu(menu);
  win.loadFile('index.html');

  const syncTimer = setInterval(async () => {
    if (win.isDestroyed()) return;
    try {
      const data = await win.webContents.executeJavaScript(`(() => {
        try {
          const raw = localStorage.getItem('study_marathon_14d_v6');
          if (!raw) return null;
          const st = JSON.parse(raw);
          const count = st && st.completedBlocks ? Object.keys(st.completedBlocks).filter(k => st.completedBlocks[k]).length : 0;
          const nextEl = document.getElementById('sd-nextup-title');
          return {
            studyTasksDone: count,
            activeDayId: (st && st.activeDayId) || '',
            nextStudyTask: nextEl ? nextEl.textContent.trim() : '',
            updatedAt: Date.now()
          };
        } catch (e) { return null; }
      })()`);
      if (data) fs.writeFileSync(getBridgeFile(), JSON.stringify(data), 'utf8');
    } catch (e) {}
  }, 3000);

  win.on('closed', () => clearInterval(syncTimer));
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
