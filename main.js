const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');

function getBaseAppDir() {
    if (app.isPackaged) {
        return process.env.PORTABLE_EXECUTABLE_DIR || path.dirname(process.execPath);
    }
    return __dirname;
}

function getDefaultSaveDir() {
    return path.join(getBaseAppDir(), 'save');
}

function getSettingsPath() {
    return path.join(app.getPath('userData'), 'vegbudget-settings.json');
}

function readSettings() {
    try {
        const p = getSettingsPath();
        if (fs.existsSync(p)) {
            return JSON.parse(fs.readFileSync(p, 'utf8')) || {};
        }
    } catch (e) {
        console.error('Failed to read settings:', e);
    }
    return {};
}

function writeSettings(settings) {
    try {
        const p = getSettingsPath();
        fs.mkdirSync(path.dirname(p), { recursive: true });
        fs.writeFileSync(p, JSON.stringify(settings, null, 2), 'utf8');
    } catch (e) {
        console.error('Failed to write settings:', e);
    }
}

function ensureSaveStructure(dir) {
    fs.mkdirSync(dir, { recursive: true });
    fs.mkdirSync(path.join(dir, 'records'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'overall'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'backups'), { recursive: true });
}

function getActiveSaveDir() {
    const settings = readSettings();
    const defaultDir = getDefaultSaveDir();
    const target = settings.saveDir && typeof settings.saveDir === 'string' && settings.saveDir.trim()
        ? settings.saveDir.trim()
        : defaultDir;
    try {
        ensureSaveStructure(target);
        return target;
    } catch (e) {
        ensureSaveStructure(defaultDir);
        return defaultDir;
    }
}

function getStorageInfo() {
    const defaultDir = getDefaultSaveDir();
    const currentDir = getActiveSaveDir();
    return {
        isDesktop: true,
        currentDir,
        defaultDir,
        isCustom: path.resolve(currentDir) !== path.resolve(defaultDir)
    };
}

function sanitizeFileSegment(str, fallback = 'item') {
    const cleaned = String(str || fallback)
        .replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')
        .replace(/\s+/g, '_')
        .replace(/_+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 48);
    return cleaned || fallback;
}

function safeReadJson(filePath) {
    try {
        if (!fs.existsSync(filePath)) return null;
        return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    } catch (e) {
        return null;
    }
}

function loadStoreFromDir(dir) {
    ensureSaveStructure(dir);
    const masterPath = path.join(dir, 'vegbudget_all_data.json');
    const backupPath = path.join(dir, 'backups', 'backup_latest.json');

    let data = safeReadJson(masterPath);
    if (!data || (!Array.isArray(data.records) && !Array.isArray(data.overallSaves))) {
        data = safeReadJson(backupPath);
    }

    if (!data || (!Array.isArray(data.records) && !Array.isArray(data.overallSaves))) {
        // Reconstruct from individual files if master & backup are missing
        const records = [];
        const recDir = path.join(dir, 'records');
        if (fs.existsSync(recDir)) {
            fs.readdirSync(recDir).filter(f => f.endsWith('.json')).forEach(f => {
                const item = safeReadJson(path.join(recDir, f));
                if (item && item.id) records.push(item);
            });
        }
        const overallSaves = [];
        const ovDir = path.join(dir, 'overall');
        if (fs.existsSync(ovDir)) {
            fs.readdirSync(ovDir).filter(f => f.endsWith('.json')).forEach(f => {
                const item = safeReadJson(path.join(ovDir, f));
                if (item && item.id) overallSaves.push(item);
            });
        }
        data = { version: 2, records, overallSaves };
    }

    return {
        version: data.version || 2,
        updatedAt: data.updatedAt || null,
        carryoverEnabled: data.carryoverEnabled,
        records: Array.isArray(data.records) ? data.records : [],
        overallSaves: Array.isArray(data.overallSaves) ? data.overallSaves : []
    };
}

function syncFolderItems(subDir, items, makeFilename) {
    fs.mkdirSync(subDir, { recursive: true });
    const expectedFiles = new Set();
    items.forEach(item => {
        if (!item || !item.id) return;
        const fname = makeFilename(item);
        expectedFiles.add(fname);
        fs.writeFileSync(path.join(subDir, fname), JSON.stringify(item, null, 2), 'utf8');
    });
    fs.readdirSync(subDir).forEach(existing => {
        if (existing.endsWith('.json') && !expectedFiles.has(existing)) {
            try {
                fs.unlinkSync(path.join(subDir, existing));
            } catch (e) {
                console.warn('Could not remove stale file:', existing, e.message);
            }
        }
    });
}

function saveStoreToDir(dir, payload) {
    ensureSaveStructure(dir);
    const normalized = {
        version: 2,
        updatedAt: new Date().toISOString(),
        carryoverEnabled: payload?.carryoverEnabled !== false,
        records: Array.isArray(payload?.records) ? payload.records : [],
        overallSaves: Array.isArray(payload?.overallSaves) ? payload.overallSaves : []
    };

    const jsonText = JSON.stringify(normalized, null, 2);
    fs.writeFileSync(path.join(dir, 'vegbudget_all_data.json'), jsonText, 'utf8');
    fs.writeFileSync(path.join(dir, 'backups', 'backup_latest.json'), jsonText, 'utf8');

    syncFolderItems(path.join(dir, 'records'), normalized.records, (rec) => {
        const dateSeg = sanitizeFileSegment(rec.date || 'undated', 'undated');
        const nameSeg = sanitizeFileSegment(rec.name, 'record');
        const idSeg = sanitizeFileSegment(rec.id, 'id');
        return `${dateSeg}_${nameSeg}_${idSeg}.json`;
    });

    syncFolderItems(path.join(dir, 'overall'), normalized.overallSaves, (ov) => {
        const typeSeg = sanitizeFileSegment(ov.periodType || 'overall', 'overall');
        const nameSeg = sanitizeFileSegment(ov.name, 'summary');
        const idSeg = sanitizeFileSegment(ov.id, 'id');
        return `${typeSeg}_${nameSeg}_${idSeg}.json`;
    });

    return normalized;
}

function createWindow() {
    const win = new BrowserWindow({
        width: 1440,
        height: 920,
        minWidth: 900,
        minHeight: 600,
        title: 'VegBudget Manager',
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js')
        },
        autoHideMenuBar: true
    });
    win.loadFile('index.html');
}

app.whenReady().then(() => {
    // Ensure default/active save folder exists immediately on launch
    getActiveSaveDir();

    ipcMain.handle('storage:getInfo', () => {
        return getStorageInfo();
    });

    ipcMain.handle('storage:load', () => {
        try {
            const info = getStorageInfo();
            const data = loadStoreFromDir(info.currentDir);
            return { ok: true, data, info };
        } catch (err) {
            return { ok: false, error: err.message, info: getStorageInfo() };
        }
    });

    ipcMain.handle('storage:save', (_event, payload) => {
        try {
            const info = getStorageInfo();
            const saved = saveStoreToDir(info.currentDir, payload);
            return { ok: true, updatedAt: saved.updatedAt, info };
        } catch (err) {
            return { ok: false, error: err.message, info: getStorageInfo() };
        }
    });

    ipcMain.handle('storage:chooseFolder', async (event) => {
        const win = BrowserWindow.fromWebContents(event.sender);
        const currentInfo = getStorageInfo();
        const res = await dialog.showOpenDialog(win, {
            title: 'Select Save Folder for VegBudget Data & Backups',
            defaultPath: currentInfo.currentDir,
            properties: ['openDirectory', 'createDirectory']
        });
        if (res.canceled || !res.filePaths || res.filePaths.length === 0) {
            return { canceled: true, info: currentInfo };
        }
        const chosenDir = res.filePaths[0];
        ensureSaveStructure(chosenDir);
        const settings = readSettings();
        settings.saveDir = chosenDir;
        writeSettings(settings);

        const newInfo = getStorageInfo();
        const data = loadStoreFromDir(chosenDir);
        return { canceled: false, info: newInfo, data };
    });

    ipcMain.handle('storage:resetFolder', () => {
        const settings = readSettings();
        delete settings.saveDir;
        writeSettings(settings);
        const info = getStorageInfo();
        const data = loadStoreFromDir(info.currentDir);
        return { ok: true, info, data };
    });

    ipcMain.handle('storage:openFolder', async () => {
        const info = getStorageInfo();
        ensureSaveStructure(info.currentDir);
        const errMsg = await shell.openPath(info.currentDir);
        return { ok: !errMsg, error: errMsg || null, info };
    });

    createWindow();
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
