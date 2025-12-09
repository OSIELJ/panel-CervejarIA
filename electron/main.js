const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const isDev = !app.isPackaged; // mais simples e confiável

let mainWindow;

function createWindow() {
  // Resolve o caminho do preload corretamente quando empacotado
  const preloadPath = path.join(__dirname, 'preload.js');
  
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: preloadPath,
      nodeIntegration: false,
      contextIsolation: true
    },
    icon: path.join(__dirname, 'build', 'icon.png'),
    title: 'Craft Beer Admin Panel',
    show: false // Não mostra até carregar
  });

  // Listener para mostrar a janela quando carregar
  mainWindow.webContents.on('did-finish-load', () => {
    mainWindow.show();
  });

  if (isDev) {
    // Dev
    mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools(); // DevTools apenas em desenvolvimento
  } else {
    // Build (EXE)
    // Quando empacotado, app.getAppPath() retorna o caminho do app.asar
    // O build está dentro do app.asar na pasta build/
    const appPath = app.getAppPath();
    const buildPath = path.join(appPath, 'build');
    const indexPath = path.join(buildPath, 'index.html');
    
    // Verifica se o arquivo existe
    try {
      if (!fs.existsSync(indexPath)) {
        // Tenta caminho alternativo
        const altPath = path.join(__dirname, '..', 'build', 'index.html');
        if (fs.existsSync(altPath)) {
          mainWindow.loadFile(altPath);
          return;
        }
      }
    } catch (err) {
      console.error("Erro ao verificar arquivo:", err);
    }
    
    // Tenta carregar com loadFile primeiro (recomendado pelo Electron)
    mainWindow.loadFile(indexPath).catch(err => {
      console.error("Erro ao carregar com loadFile:", err);
      // Fallback: tenta com loadURL usando file://
      const fileUrl = pathToFileURL(indexPath).href;
      mainWindow.loadURL(fileUrl).catch(err2 => {
        console.error("Erro ao carregar com loadURL:", err2);
        // Último fallback: caminho relativo
        const altPath = path.join(__dirname, '..', 'build', 'index.html');
        mainWindow.loadFile(altPath);
      });
    });
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
