// main.js - Processus principal Electron
import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import Papa from 'papaparse';
import PDFDocument from 'pdfkit';
import blobStream from 'blob-stream';

import {
  initDatabase,
  closeDatabase,
  getUsers,
  getUserById,
  authenticateUser,
  createUser,
  updateUser,
  deleteUser,
  getTables,
  getTableById,
  createTable,
  updateTableStatus,
  deleteTable,
  initTablesFromConfig,
  getSessions,
  getSessionById,
  createSession,
  endSession,
  getActiveSession,
  getTodaySessions,
  logAudit,
  getAuditLogs,
  getDailyStats,
  getRevenueByServer,
  getTableStats,
  closeDailyReport,
  getConfig,
  setConfig,
  backupDatabase,
} from './database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow;
let appConfig;

// Désactiver l'accélération matérielle pour compatibilité
app.disableHardwareAcceleration();

/**
 * Charge la configuration depuis config.json
 */
function loadConfig() {
  try {
    const configPath = app.isPackaged
      ? path.join(process.resourcesPath, 'config', 'sample-config.json')
      : path.join(process.cwd(), 'config', 'sample-config.json');

    if (fs.existsSync(configPath)) {
      const configData = fs.readFileSync(configPath, 'utf-8');
      appConfig = JSON.parse(configData);
      console.log('Configuration loaded:', appConfig);
      return appConfig;
    } else {
      console.warn('Config file not found, using defaults');
      appConfig = getDefaultConfig();
      return appConfig;
    }
  } catch (error) {
    console.error('Error loading config:', error);
    appConfig = getDefaultConfig();
    return appConfig;
  }
}

function getDefaultConfig() {
  return {
    appName: 'DAVINCI POOL',
    language: 'fr',
    tables: [],
    pricing: {},
    currency: 'DH',
  };
}

/**
 * Crée la fenêtre principale
 */
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    title: 'DAVINCI POOL',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
    },
  });

  // En développement, charger depuis le serveur Vite
  if (!app.isPackaged) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    // En production, charger depuis les fichiers compilés
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

/**
 * Initialisation de l'application
 */
app.whenReady().then(() => {
  console.log('App is ready');

  // Charger la configuration
  loadConfig();

  // Initialiser la base de données
  initDatabase();

  // Initialiser les tables depuis la config
  if (appConfig.tables && appConfig.tables.length > 0) {
    initTablesFromConfig(appConfig.tables);
  }

  // Créer la fenêtre
  createWindow();

  // Sauvegarde automatique
  if (appConfig.autoSave && appConfig.autoSave.enabled) {
    const interval = appConfig.autoSave.intervalMinutes * 60 * 1000;
    setInterval(() => {
      performBackup();
    }, interval);
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  closeDatabase();
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  closeDatabase();
});

// ============ IPC HANDLERS - USERS ============

ipcMain.handle('db:getUsers', async () => {
  try {
    return getUsers();
  } catch (error) {
    console.error('Error getting users:', error);
    throw error;
  }
});

ipcMain.handle('db:getUserById', async (event, id) => {
  try {
    return getUserById(id);
  } catch (error) {
    console.error('Error getting user:', error);
    throw error;
  }
});

ipcMain.handle('db:authenticateUser', async (event, name, pin) => {
  try {
    const user = authenticateUser(name, pin);
    if (user) {
      logAudit(user.id, 'LOGIN', `User ${name} logged in`);
    }
    return user;
  } catch (error) {
    console.error('Error authenticating user:', error);
    throw error;
  }
});

ipcMain.handle('db:createUser', async (event, name, role, pin) => {
  try {
    const userId = createUser(name, role, pin);
    logAudit(null, 'CREATE_USER', `Created user ${name} with role ${role}`, 'user', userId);
    return userId;
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
});

ipcMain.handle('db:updateUser', async (event, id, data) => {
  try {
    const result = updateUser(id, data);
    logAudit(null, 'UPDATE_USER', `Updated user ${id}`, 'user', id);
    return result;
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
});

ipcMain.handle('db:deleteUser', async (event, id) => {
  try {
    const result = deleteUser(id);
    logAudit(null, 'DELETE_USER', `Deleted user ${id}`, 'user', id);
    return result;
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
});

// ============ IPC HANDLERS - TABLES ============

ipcMain.handle('db:getTables', async () => {
  try {
    return getTables();
  } catch (error) {
    console.error('Error getting tables:', error);
    throw error;
  }
});

ipcMain.handle('db:getTableById', async (event, id) => {
  try {
    return getTableById(id);
  } catch (error) {
    console.error('Error getting table:', error);
    throw error;
  }
});

ipcMain.handle('db:createTable', async (event, name, type) => {
  try {
    const tableId = createTable(name, type);
    logAudit(null, 'CREATE_TABLE', `Created table ${name}`, 'table', tableId);
    return tableId;
  } catch (error) {
    console.error('Error creating table:', error);
    throw error;
  }
});

ipcMain.handle('db:updateTableStatus', async (event, id, status, sessionId) => {
  try {
    const result = updateTableStatus(id, status, sessionId);
    logAudit(null, 'UPDATE_TABLE_STATUS', `Table ${id} status: ${status}`, 'table', id);
    return result;
  } catch (error) {
    console.error('Error updating table status:', error);
    throw error;
  }
});

ipcMain.handle('db:deleteTable', async (event, id) => {
  try {
    const result = deleteTable(id);
    logAudit(null, 'DELETE_TABLE', `Deleted table ${id}`, 'table', id);
    return result;
  } catch (error) {
    console.error('Error deleting table:', error);
    throw error;
  }
});

// ============ IPC HANDLERS - SESSIONS ============

ipcMain.handle('db:getSessions', async (event, filters) => {
  try {
    return getSessions(filters);
  } catch (error) {
    console.error('Error getting sessions:', error);
    throw error;
  }
});

ipcMain.handle('db:getSessionById', async (event, id) => {
  try {
    return getSessionById(id);
  } catch (error) {
    console.error('Error getting session:', error);
    throw error;
  }
});

ipcMain.handle('db:createSession', async (event, data) => {
  try {
    const sessionId = createSession(data);
    logAudit(data.userId, 'START_SESSION', `Started session on table ${data.tableId}`, 'session', sessionId);
    return sessionId;
  } catch (error) {
    console.error('Error creating session:', error);
    throw error;
  }
});

ipcMain.handle('db:endSession', async (event, id, endTime, duration, price, userId, offered, reason) => {
  try {
    const result = endSession(id, endTime, duration, price, userId, offered, reason);
    logAudit(userId, 'END_SESSION', `Ended session ${id}, price: ${price}, offered: ${offered}`, 'session', id);
    return result;
  } catch (error) {
    console.error('Error ending session:', error);
    throw error;
  }
});

ipcMain.handle('db:getActiveSession', async (event, tableId) => {
  try {
    return getActiveSession(tableId);
  } catch (error) {
    console.error('Error getting active session:', error);
    throw error;
  }
});

ipcMain.handle('db:getTodaySessions', async () => {
  try {
    return getTodaySessions();
  } catch (error) {
    console.error('Error getting today sessions:', error);
    throw error;
  }
});

// ============ IPC HANDLERS - AUDIT ============

ipcMain.handle('db:logAudit', async (event, userId, action, details, entityType, entityId) => {
  try {
    return logAudit(userId, action, details, entityType, entityId);
  } catch (error) {
    console.error('Error logging audit:', error);
    throw error;
  }
});

ipcMain.handle('db:getAuditLogs', async (event, filters) => {
  try {
    return getAuditLogs(filters);
  } catch (error) {
    console.error('Error getting audit logs:', error);
    throw error;
  }
});

// ============ IPC HANDLERS - REPORTS ============

ipcMain.handle('db:getDailyStats', async (event, date) => {
  try {
    return getDailyStats(date);
  } catch (error) {
    console.error('Error getting daily stats:', error);
    throw error;
  }
});

ipcMain.handle('db:getRevenueByServer', async (event, date) => {
  try {
    return getRevenueByServer(date);
  } catch (error) {
    console.error('Error getting revenue by server:', error);
    throw error;
  }
});

ipcMain.handle('db:getTableStats', async (event, date) => {
  try {
    return getTableStats(date);
  } catch (error) {
    console.error('Error getting table stats:', error);
    throw error;
  }
});

ipcMain.handle('db:closeDailyReport', async (event, date, userId) => {
  try {
    const result = closeDailyReport(date, userId);
    logAudit(userId, 'CLOSE_DAILY_REPORT', `Closed daily report for ${date}`);
    return result;
  } catch (error) {
    console.error('Error closing daily report:', error);
    throw error;
  }
});

// ============ IPC HANDLERS - CONFIG ============

ipcMain.handle('db:getConfig', async (event, key) => {
  try {
    return getConfig(key);
  } catch (error) {
    console.error('Error getting config:', error);
    throw error;
  }
});

ipcMain.handle('db:setConfig', async (event, key, value, description) => {
  try {
    return setConfig(key, value, description);
  } catch (error) {
    console.error('Error setting config:', error);
    throw error;
  }
});

ipcMain.handle('config:load', async () => {
  try {
    return appConfig;
  } catch (error) {
    console.error('Error loading config:', error);
    throw error;
  }
});

// ============ IPC HANDLERS - EXPORT ============

ipcMain.handle('export:csv', async (event, data, filename) => {
  try {
    const csv = Papa.unparse(data);
    const userDataPath = app.getPath('userData');
    const exportPath = path.join(userDataPath, 'exports');

    if (!fs.existsSync(exportPath)) {
      fs.mkdirSync(exportPath, { recursive: true });
    }

    const filePath = path.join(exportPath, filename);
    fs.writeFileSync(filePath, csv, 'utf-8');

    console.log('CSV exported to:', filePath);
    return { success: true, path: filePath };
  } catch (error) {
    console.error('Error exporting CSV:', error);
    throw error;
  }
});

ipcMain.handle('export:pdf', async (event, data, filename) => {
  try {
    const userDataPath = app.getPath('userData');
    const exportPath = path.join(userDataPath, 'exports');

    if (!fs.existsSync(exportPath)) {
      fs.mkdirSync(exportPath, { recursive: true });
    }

    const filePath = path.join(exportPath, filename);

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument();
      const stream = fs.createWriteStream(filePath);

      doc.pipe(stream);

      // En-tête
      doc.fontSize(20).text('DAVINCI POOL', { align: 'center' });
      doc.fontSize(16).text('Rapport de Journée', { align: 'center' });
      doc.moveDown();

      // Contenu
      doc.fontSize(12);
      doc.text(`Date: ${data.date || new Date().toLocaleDateString('fr-FR')}`);
      doc.text(`Chiffre d'affaires total: ${data.totalRevenue || 0} DH`);
      doc.text(`Nombre de sessions: ${data.totalSessions || 0}`);
      doc.text(`Sessions offertes: ${data.totalOffered || 0}`);
      doc.moveDown();

      // Tables
      if (data.tableStats && data.tableStats.length > 0) {
        doc.fontSize(14).text('Statistiques par table:', { underline: true });
        doc.fontSize(10);
        data.tableStats.forEach(table => {
          doc.text(`${table.table_name}: ${table.sessions_count} sessions, ${table.total_duration} min, ${table.revenue} DH`);
        });
        doc.moveDown();
      }

      // Serveurs
      if (data.serverStats && data.serverStats.length > 0) {
        doc.fontSize(14).text('Revenus par serveur:', { underline: true });
        doc.fontSize(10);
        data.serverStats.forEach(server => {
          doc.text(`${server.server_name}: ${server.sessions_count} sessions, ${server.revenue} DH`);
        });
      }

      doc.end();

      stream.on('finish', () => {
        console.log('PDF exported to:', filePath);
        resolve({ success: true, path: filePath });
      });

      stream.on('error', reject);
    });
  } catch (error) {
    console.error('Error exporting PDF:', error);
    throw error;
  }
});

// ============ IPC HANDLERS - SYSTEM ============

ipcMain.handle('system:backup', async () => {
  try {
    const result = await performBackup();
    return result;
  } catch (error) {
    console.error('Error backing up database:', error);
    throw error;
  }
});

ipcMain.handle('system:version', async () => {
  return app.getVersion();
});

// ============ BACKUP FUNCTION ============

async function performBackup() {
  try {
    const userDataPath = app.getPath('userData');
    const backupPath = path.join(userDataPath, 'backups');

    if (!fs.existsSync(backupPath)) {
      fs.mkdirSync(backupPath, { recursive: true });
    }

    const timestamp = new Date().toISOString().replace(/:/g, '-').split('.')[0];
    const backupFile = path.join(backupPath, `davinci_pool_backup_${timestamp}.db`);

    await backupDatabase(backupFile);

    setConfig('last_backup', new Date().toISOString());

    console.log('Database backed up to:', backupFile);
    return { success: true, path: backupFile };
  } catch (error) {
    console.error('Backup error:', error);
    throw error;
  }
}

console.log('Main process initialized');
