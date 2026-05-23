# { QUASNAM EDITOR }

![Quasnam Editor Logo](icon.png)
[![Download Quasnam Editor](https://a.fsdn.com/con/app/sf-download-button)](https://sourceforge.net/projects/quasnam-editor/files/latest/download)

Quasnam Editor is a sleek, minimalist, high-performance desktop code editor built for developers who want a fast, distraction-free environment. Think of it as **Sublime Text on steroids**—offering a lightweight text-editing core combined with deep, one-click integration into your native operating system's terminal environment.

---

## ✨ Features

* 📂 **Native System File Access:** Fully integrated with the browser and Electron's file handler layers to open and save scripts natively without messy popup prompts.
* 📑 **State-Tracked Multi-Tabs:** Work on multiple files simultaneously with independent text-memory tracking and quick-close custom tab controls.
* 💻 **Working Directory Terminal Link:** A dedicated tool belt action that launches your OS's default native terminal window, automatically pre-configured to drop you straight into your current project folder.
* 🎨 **Clean Cyberpunk UI:** A carefully curated dark-mode environment designed to keep your eyes comfortable during long coding sessions.

---

## 🛠️ Tech Stack

* **Frontend Layout:** HTML5, CSS3, JavaScript (ES6+)
* **Runtime Desktop Wrapper:** Node.js & Electron
* **Build Box System:** Electron Packager

---

## 🚀 Getting Started (Development Mode)

If you want to run the source code locally or modify the editor, follow these quick steps:

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### 1. Clone the Repository
```bash
git clone https://github.com/YOUR_GITHUB_USERNAME/quasnam-editor.git
cd quasnam-editor
```

### 2. Install Project Dependencies
This installs the required desktop development binaries:
```bash
npm install
```

### 3. Launch the App
Run the local compiler to open the editor frame immediately:
```bash
npm start
```

---

## 🏗️ Build Your Own Code Editor (How It Works)

The full web frontend assets (`Index.html`, `style.css`, and `app.js`) are open-source and included in this repository. You can modify these files or replace them entirely to build your own tailored desktop workspace using Electron! 

Here is exactly how the architecture hooks your web elements into desktop application systems:

### 1. The UI Layer (`Index.html` & `style.css`)
The visual layout uses lightweight web code. Instead of displaying a standard in-app browser preview pane, the layout utilizes a full-screen `textarea` workspace block styled with a custom tab control layout.

### 2. The OS IPC Bridge (`main.js` & `app.js`)
Electron projects use a background script known as the **Main Process** (`main.js`) to generate a desktop application frame and render the HTML web files. To perform actions on your actual computer (such as executing commands or opening external tools), the frontend webpage talks to the background file via **Inter-Process Communication (IPC)**.

For example, when you click the "Open Terminal" action button on the webpage interface, the frontend sends a signal across the execution bridge:
```javascript
// Inside app.js
ipcRenderer.send('launch-terminal');
```

The desktop background environment listens for this signal, captures the exact file folder path the editor is currently sitting inside, and launches a fresh, native system command prompt pointing directly to that directory:
```javascript
// Inside main.js
ipcMain.on('launch-terminal', () => {
    const workingDir = app.getAppPath();
    
    // Spawns native system processes depending on your OS
    if (process.platform === 'win32') {
        exec(`start cmd.exe /K "cd /d ${workingDir}"`); // Windows Command Prompt
    } else if (process.platform === 'linux') {
        exec(`x-terminal-emulator`, { cwd: workingDir }); // Linux System Terminal
    }
});
```

You can scale this bridge up by creating new click listeners inside `app.js` and expanding the command handlers inside `main.js` to create file compilers, system macro shortcuts, or custom automation extensions!

---

## 📦 Compiling & Packaging

You can bake your custom web modifications into standalone desktop application build folders containing a direct launcher file:

### Target Windows Executable (`.exe`)
To compile a standalone application build directory while running on Windows:
```bash
npm run package-win
```

### Target Linux Execution Binary
To compile a standalone binary setup on an ARM64 Linux system (like a Raspberry Pi 5 setup):
```bash
npm run package-linux
```

The final distribution assets will be cleanly built out into the local `dist/` directory folder.

---

## 📝 License

This project is open-source and available under the [MIT License](LICENSE).
