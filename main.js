const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { exec } = require('child_process');

function createWindow() {
    const mainWindow = new BrowserWindow({
        width: 1000,
        height: 700,
        backgroundColor: '#1e1e1e',
        icon: path.join(__dirname, 'icon.ico'),
        webPreferences: {
            nodeIntegration: true,    
            contextIsolation: false   
        }
    });

    mainWindow.loadFile('Index.html');
}

// Watch for the launch signal
ipcMain.on('launch-terminal', () => {
    const platform = process.platform;
    
    // Get the current working directory of Quasnam Editor
    const workingDir = app.getAppPath(); 
    
    if (platform === 'linux') {
        // 'x-terminal-emulator' can take working directory flags, 
        // but passing the working directory option to exec handles it cleanly across Linux variants.
        exec('x-terminal-emulator', { cwd: workingDir }, (err) => {
            if (err) {
                // Fallback for Raspberry Pi's default lxterminal using its native work-dir flag (--working-directory)
                exec(`lxterminal --working-directory="${workingDir}"`);
            }
        });
    } else if (platform === 'win32') {
        // Windows fallback: starts cmd and pushes it to the directory path
        exec(`start cmd.exe /K "cd /d ${workingDir}"`);
    } else if (platform === 'darwin') {
        // macOS fallback: opens a terminal session pointing to the folder path
        exec(`open -a Terminal "${workingDir}"`);
    }
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});