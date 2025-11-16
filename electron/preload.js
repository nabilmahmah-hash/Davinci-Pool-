// preload.js - Script preload pour exposer l'API IPC de manière sécurisée
import { contextBridge, ipcRenderer } from 'electron';

// Expose les API protégées au renderer process
contextBridge.exposeInMainWorld('electronAPI', {
  // Users
  getUsers: () => ipcRenderer.invoke('db:getUsers'),
  getUserById: (id) => ipcRenderer.invoke('db:getUserById', id),
  authenticateUser: (name, pin) => ipcRenderer.invoke('db:authenticateUser', name, pin),
  createUser: (name, role, pin) => ipcRenderer.invoke('db:createUser', name, role, pin),
  updateUser: (id, data) => ipcRenderer.invoke('db:updateUser', id, data),
  deleteUser: (id) => ipcRenderer.invoke('db:deleteUser', id),

  // Tables
  getTables: () => ipcRenderer.invoke('db:getTables'),
  getTableById: (id) => ipcRenderer.invoke('db:getTableById', id),
  createTable: (name, type) => ipcRenderer.invoke('db:createTable', name, type),
  updateTableStatus: (id, status, sessionId) => ipcRenderer.invoke('db:updateTableStatus', id, status, sessionId),
  deleteTable: (id) => ipcRenderer.invoke('db:deleteTable', id),

  // Sessions
  getSessions: (filters) => ipcRenderer.invoke('db:getSessions', filters),
  getSessionById: (id) => ipcRenderer.invoke('db:getSessionById', id),
  createSession: (data) => ipcRenderer.invoke('db:createSession', data),
  endSession: (id, endTime, duration, price, userId, offered, reason) =>
    ipcRenderer.invoke('db:endSession', id, endTime, duration, price, userId, offered, reason),
  getActiveSession: (tableId) => ipcRenderer.invoke('db:getActiveSession', tableId),
  getTodaySessions: () => ipcRenderer.invoke('db:getTodaySessions'),

  // Audit
  logAudit: (userId, action, details, entityType, entityId) =>
    ipcRenderer.invoke('db:logAudit', userId, action, details, entityType, entityId),
  getAuditLogs: (filters) => ipcRenderer.invoke('db:getAuditLogs', filters),

  // Reports
  getDailyStats: (date) => ipcRenderer.invoke('db:getDailyStats', date),
  getRevenueByServer: (date) => ipcRenderer.invoke('db:getRevenueByServer', date),
  getTableStats: (date) => ipcRenderer.invoke('db:getTableStats', date),
  closeDailyReport: (date, userId) => ipcRenderer.invoke('db:closeDailyReport', date, userId),

  // Config
  getConfig: (key) => ipcRenderer.invoke('db:getConfig', key),
  setConfig: (key, value, description) => ipcRenderer.invoke('db:setConfig', key, value, description),
  loadAppConfig: () => ipcRenderer.invoke('config:load'),

  // Export
  exportCSV: (data, filename) => ipcRenderer.invoke('export:csv', data, filename),
  exportPDF: (data, filename) => ipcRenderer.invoke('export:pdf', data, filename),

  // System
  backupDatabase: () => ipcRenderer.invoke('system:backup'),
  getAppVersion: () => ipcRenderer.invoke('system:version'),
});

console.log('Preload script loaded successfully');
