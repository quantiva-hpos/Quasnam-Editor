// Check if running inside Electron environment safely
const ipcRenderer = typeof require !== 'undefined' ? require('electron').ipcRenderer : null;

const codeInput = document.getElementById('code-input');
const codeFileInput = document.getElementById('code-file');
const saveFileInput = document.getElementById('save-file');
const openTerminalBtn = document.getElementById('open-terminal');
const newTabBtn = document.getElementById('newtab');
const tabsList = document.querySelector('.tabs-list');

let tabData = { "1": "" };
let activeTabId = "1";

document.addEventListener('DOMContentLoaded', () => {
    setupTabContent(document.querySelector('.tab[data-tab-id="1"]'), "Untitled-1");
});

function setupTabContent(tabElement, name) {
    tabElement.innerHTML = `
        <span class="tab-name">${name}</span>
        <button class="tab-close">&times;</button>
    `;
}

// Track input changes
codeInput.addEventListener('input', () => {
    tabData[activeTabId] = codeInput.value;
});

// Launch Default OS Terminal Button Trigger
openTerminalBtn.addEventListener('click', () => {
    if (ipcRenderer) {
        ipcRenderer.send('launch-terminal'); // Send signal up to main.js to handle the OS execution
    } else {
        alert("System terminal execution is only supported when running the Desktop App.");
    }
});

// Open File Mechanism
codeFileInput.addEventListener('click', () => {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.html, .css, .js, .py, .cpp, .txt';
    fileInput.onchange = function(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                codeInput.value = e.target.result;
                tabData[activeTabId] = e.target.result;
                
                const activeTabNameSpan = document.querySelector(`.tab[data-tab-id="${activeTabId}"] .tab-name`);
                if (activeTabNameSpan) activeTabNameSpan.textContent = file.name;
            };
            reader.readAsText(file);
        }
    };
    fileInput.click();
});

// Save File Mechanism
saveFileInput.addEventListener('click', async () => {
    const currentCode = codeInput.value;
    const activeTabButton = document.querySelector(`.tab[data-tab-id="${activeTabId}"]`);
    const activeTabNameSpan = activeTabButton ? activeTabButton.querySelector('.tab-name') : null;
    const currentTabName = activeTabNameSpan ? activeTabNameSpan.textContent : `Untitled-${activeTabId}.html`;

    const options = {
        suggestedName: currentTabName,
        types: [{
            description: 'Source Files',
            accept: { 'text/plain': ['.html', '.css', '.js', '.py', '.json', '.txt', '.cpp'] }
        }]
    };

    try {
        const handle = await window.showSaveFilePicker(options);
        const writable = await handle.createWritable();
        await writable.write(currentCode);
        await writable.close();

        if (activeTabNameSpan) {
            activeTabNameSpan.textContent = handle.name;
        }
    } catch (err) {
        if (err.name !== 'AbortError') console.error('Error saving file:', err);
    }
});

// Tab Creation 
newTabBtn.addEventListener('click', () => {
    const nextTabId = String(Date.now()); 
    tabData[nextTabId] = "";

    const newTab = document.createElement('button');
    newTab.className = 'tab';
    newTab.setAttribute('data-tab-id', nextTabId);
    
    const visualIndex = document.querySelectorAll('.tab').length + 1;
    setupTabContent(newTab, `Untitled-${visualIndex}`);
    
    tabsList.appendChild(newTab);
    switchTab(nextTabId);
});

// Tabs UI Event Clicks
tabsList.addEventListener('click', (e) => {
    const tabButton = e.target.closest('.tab');
    if (!tabButton) return;

    const targetId = tabButton.getAttribute('data-tab-id');

    if (e.target.classList.contains('tab-close')) {
        e.stopPropagation();
        closeTab(targetId, tabButton);
    } else {
        switchTab(targetId);
    }
});

function closeTab(tabId, tabElement) {
    if (Object.keys(tabData).length <= 1) return;

    delete tabData[tabId];
    tabElement.remove();

    if (activeTabId === tabId) {
        const remainingTabs = Object.keys(tabData);
        const fallbackId = remainingTabs[remainingTabs.length - 1];
        switchTab(fallbackId);
    }
}

function switchTab(tabId) {
    activeTabId = tabId;
    document.querySelectorAll('.tab').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-tab-id') === tabId);
    });
    codeInput.value = tabData[tabId] || "";
}