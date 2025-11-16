// webAPI.js - API mock pour remplacer window.electronAPI dans le navigateur
// Utilise localStorage pour stocker les données

class WebDatabaseAPI {
  constructor() {
    this.initStorage();
  }

  initStorage() {
    // Initialiser le stockage si vide
    if (!localStorage.getItem('davinci_users')) {
      localStorage.setItem('davinci_users', JSON.stringify([
        { id: 1, name: 'Admin', role: 'admin', pin: '0000', active: 1, created_at: new Date().toISOString() },
        { id: 2, name: 'Serveur 1', role: 'server', pin: '1234', active: 1, created_at: new Date().toISOString() }
      ]));
    }

    if (!localStorage.getItem('davinci_tables')) {
      localStorage.setItem('davinci_tables', JSON.stringify([]));
    }

    if (!localStorage.getItem('davinci_sessions')) {
      localStorage.setItem('davinci_sessions', JSON.stringify([]));
    }

    if (!localStorage.getItem('davinci_audit')) {
      localStorage.setItem('davinci_audit', JSON.stringify([]));
    }

    if (!localStorage.getItem('davinci_config')) {
      localStorage.setItem('davinci_config', JSON.stringify({}));
    }
  }

  // ============ USERS ============

  async getUsers() {
    const users = JSON.parse(localStorage.getItem('davinci_users') || '[]');
    return users.filter(u => u.active === 1);
  }

  async getUserById(id) {
    const users = JSON.parse(localStorage.getItem('davinci_users') || '[]');
    return users.find(u => u.id === id);
  }

  async authenticateUser(name, pin) {
    const users = JSON.parse(localStorage.getItem('davinci_users') || '[]');
    return users.find(u => u.name === name && u.pin === pin && u.active === 1);
  }

  async createUser(name, role, pin) {
    const users = JSON.parse(localStorage.getItem('davinci_users') || '[]');
    const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
    const newUser = {
      id: newId,
      name,
      role,
      pin,
      active: 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    users.push(newUser);
    localStorage.setItem('davinci_users', JSON.stringify(users));
    return newId;
  }

  async updateUser(id, data) {
    const users = JSON.parse(localStorage.getItem('davinci_users') || '[]');
    const index = users.findIndex(u => u.id === id);
    if (index !== -1) {
      users[index] = { ...users[index], ...data, updated_at: new Date().toISOString() };
      localStorage.setItem('davinci_users', JSON.stringify(users));
      return { changes: 1 };
    }
    return { changes: 0 };
  }

  async deleteUser(id) {
    const users = JSON.parse(localStorage.getItem('davinci_users') || '[]');
    const index = users.findIndex(u => u.id === id);
    if (index !== -1) {
      users[index].active = 0;
      localStorage.setItem('davinci_users', JSON.stringify(users));
      return { changes: 1 };
    }
    return { changes: 0 };
  }

  // ============ TABLES ============

  async getTables() {
    return JSON.parse(localStorage.getItem('davinci_tables') || '[]');
  }

  async getTableById(id) {
    const tables = JSON.parse(localStorage.getItem('davinci_tables') || '[]');
    return tables.find(t => t.id === id);
  }

  async createTable(name, type) {
    const tables = JSON.parse(localStorage.getItem('davinci_tables') || '[]');
    const newId = tables.length > 0 ? Math.max(...tables.map(t => t.id)) + 1 : 1;
    const newTable = {
      id: newId,
      name,
      type,
      status: 'available',
      current_session_id: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    tables.push(newTable);
    localStorage.setItem('davinci_tables', JSON.stringify(tables));
    return newId;
  }

  async updateTableStatus(id, status, sessionId = null) {
    const tables = JSON.parse(localStorage.getItem('davinci_tables') || '[]');
    const index = tables.findIndex(t => t.id === id);
    if (index !== -1) {
      tables[index].status = status;
      tables[index].current_session_id = sessionId;
      tables[index].updated_at = new Date().toISOString();
      localStorage.setItem('davinci_tables', JSON.stringify(tables));
      return { changes: 1 };
    }
    return { changes: 0 };
  }

  async deleteTable(id) {
    const tables = JSON.parse(localStorage.getItem('davinci_tables') || '[]');
    const filtered = tables.filter(t => t.id !== id);
    localStorage.setItem('davinci_tables', JSON.stringify(filtered));
    return { changes: tables.length - filtered.length };
  }

  // ============ SESSIONS ============

  async getSessions(filters = {}) {
    let sessions = JSON.parse(localStorage.getItem('davinci_sessions') || '[]');

    if (filters.date) {
      sessions = sessions.filter(s => s.session_date === filters.date);
    }
    if (filters.tableId) {
      sessions = sessions.filter(s => s.table_id === filters.tableId);
    }
    if (filters.serverId) {
      sessions = sessions.filter(s => s.server_id === filters.serverId);
    }

    return sessions.sort((a, b) => new Date(b.start_time) - new Date(a.start_time));
  }

  async getSessionById(id) {
    const sessions = JSON.parse(localStorage.getItem('davinci_sessions') || '[]');
    return sessions.find(s => s.id === id);
  }

  async createSession(data) {
    const sessions = JSON.parse(localStorage.getItem('davinci_sessions') || '[]');
    const newId = sessions.length > 0 ? Math.max(...sessions.map(s => s.id)) + 1 : 1;
    const newSession = {
      id: newId,
      table_id: data.tableId,
      joueur1: data.joueur1 || null,
      joueur2: data.joueur2 || null,
      server_id: data.serverId || null,
      start_time: data.startTime,
      end_time: null,
      duration_min: null,
      price: 0,
      offered: 0,
      offer_reason: null,
      note: data.note || null,
      session_date: data.sessionDate,
      created_by: data.userId,
      closed_by: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    sessions.push(newSession);
    localStorage.setItem('davinci_sessions', JSON.stringify(sessions));

    // Mettre à jour le statut de la table
    await this.updateTableStatus(data.tableId, 'running', newId);

    return newId;
  }

  async endSession(id, endTime, duration, price, userId, offered = 0, reason = null) {
    const sessions = JSON.parse(localStorage.getItem('davinci_sessions') || '[]');
    const index = sessions.findIndex(s => s.id === id);
    if (index !== -1) {
      sessions[index].end_time = endTime;
      sessions[index].duration_min = duration;
      sessions[index].price = price;
      sessions[index].offered = offered;
      sessions[index].offer_reason = reason;
      sessions[index].closed_by = userId;
      sessions[index].updated_at = new Date().toISOString();
      localStorage.setItem('davinci_sessions', JSON.stringify(sessions));

      // Mettre à jour le statut de la table
      await this.updateTableStatus(sessions[index].table_id, 'available', null);

      return { changes: 1 };
    }
    return { changes: 0 };
  }

  async getActiveSession(tableId) {
    const sessions = JSON.parse(localStorage.getItem('davinci_sessions') || '[]');
    return sessions.find(s => s.table_id === tableId && s.end_time === null);
  }

  async getTodaySessions() {
    const today = new Date().toISOString().split('T')[0];
    return this.getSessions({ date: today });
  }

  // ============ AUDIT ============

  async logAudit(userId, action, details, entityType = null, entityId = null) {
    const audits = JSON.parse(localStorage.getItem('davinci_audit') || '[]');
    const newId = audits.length > 0 ? Math.max(...audits.map(a => a.id)) + 1 : 1;
    const newAudit = {
      id: newId,
      user_id: userId,
      action,
      details,
      entity_type: entityType,
      entity_id: entityId,
      timestamp: new Date().toISOString()
    };
    audits.push(newAudit);
    localStorage.setItem('davinci_audit', JSON.stringify(audits));
    return newId;
  }

  async getAuditLogs(filters = {}) {
    let audits = JSON.parse(localStorage.getItem('davinci_audit') || '[]');

    if (filters.userId) {
      audits = audits.filter(a => a.user_id === filters.userId);
    }
    if (filters.action) {
      audits = audits.filter(a => a.action === filters.action);
    }

    return audits.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  // ============ REPORTS ============

  async getDailyStats(date) {
    const sessions = await this.getSessions({ date });
    const totalRevenue = sessions
      .filter(s => s.offered === 0)
      .reduce((sum, s) => sum + (s.price || 0), 0);

    return {
      total_sessions: sessions.length,
      total_revenue: totalRevenue,
      total_offered: sessions.filter(s => s.offered === 1).length,
      total_duration: sessions.reduce((sum, s) => sum + (s.duration_min || 0), 0)
    };
  }

  async getRevenueByServer(date) {
    const sessions = await this.getSessions({ date });
    const users = await this.getUsers();

    const revenueByServer = {};
    sessions.forEach(session => {
      const serverId = session.server_id || 0;
      if (!revenueByServer[serverId]) {
        revenueByServer[serverId] = {
          server_id: serverId,
          server_name: users.find(u => u.id === serverId)?.name || 'Non assigné',
          sessions_count: 0,
          revenue: 0
        };
      }
      revenueByServer[serverId].sessions_count++;
      if (session.offered === 0) {
        revenueByServer[serverId].revenue += session.price || 0;
      }
    });

    return Object.values(revenueByServer);
  }

  async getTableStats(date) {
    const sessions = await this.getSessions({ date });
    const tables = await this.getTables();

    const statsByTable = {};
    sessions.forEach(session => {
      const tableId = session.table_id;
      if (!statsByTable[tableId]) {
        statsByTable[tableId] = {
          table_id: tableId,
          table_name: tables.find(t => t.id === tableId)?.name || 'Inconnue',
          sessions_count: 0,
          total_duration: 0,
          revenue: 0
        };
      }
      statsByTable[tableId].sessions_count++;
      statsByTable[tableId].total_duration += session.duration_min || 0;
      if (session.offered === 0) {
        statsByTable[tableId].revenue += session.price || 0;
      }
    });

    return Object.values(statsByTable);
  }

  async closeDailyReport(date, userId) {
    // Dans la version web, on ne fait rien de spécial
    await this.logAudit(userId, 'CLOSE_DAILY_REPORT', `Closed daily report for ${date}`);
    return { success: true };
  }

  // ============ CONFIG ============

  async getConfig(key) {
    const config = JSON.parse(localStorage.getItem('davinci_config') || '{}');
    return config[key];
  }

  async setConfig(key, value, description = null) {
    const config = JSON.parse(localStorage.getItem('davinci_config') || '{}');
    config[key] = { value, description, updated_at: new Date().toISOString() };
    localStorage.setItem('davinci_config', JSON.stringify(config));
    return { changes: 1 };
  }

  async loadAppConfig() {
    // Charger la config depuis le fichier JSON (simulé)
    return {
      appName: 'DAVINCI POOL',
      language: 'fr',
      tables: [
        { id: 1, name: 'Snooker Grand 1', type: 'snooker_grand' },
        { id: 2, name: 'Snooker Grand 2', type: 'snooker_grand' },
        { id: 3, name: 'Snooker Mini 1', type: 'snooker_mini' },
        { id: 4, name: 'Snooker Mini 2', type: 'snooker_mini' }
      ],
      pricing: {
        snooker_grand: {
          type: 'per_minute',
          rate: 0.5833,
          display: '35 DH/heure'
        },
        snooker_mini: {
          type: 'per_minute',
          rate: 0.4167,
          display: '25 DH/heure'
        }
      },
      autoSave: {
        enabled: true,
        intervalMinutes: 30
      },
      currency: 'DH',
      timeFormat: '24h',
      dateFormat: 'DD/MM/YYYY'
    };
  }

  // ============ EXPORT ============

  async exportCSV(data, filename) {
    // Dans le navigateur, on télécharge le fichier
    const csv = this.arrayToCSV(data);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    return { success: true, path: filename };
  }

  async exportPDF(data, filename) {
    console.warn('Export PDF non disponible en mode web. Utilisez Export CSV à la place.');
    return { success: false, message: 'PDF export not available in web mode' };
  }

  arrayToCSV(data) {
    if (data.length === 0) return '';
    const headers = Object.keys(data[0]);
    const rows = data.map(row => headers.map(header => JSON.stringify(row[header] || '')).join(','));
    return [headers.join(','), ...rows].join('\n');
  }

  // ============ SYSTEM ============

  async backupDatabase() {
    // Dans le navigateur, on exporte toutes les données
    const backup = {
      users: JSON.parse(localStorage.getItem('davinci_users') || '[]'),
      tables: JSON.parse(localStorage.getItem('davinci_tables') || '[]'),
      sessions: JSON.parse(localStorage.getItem('davinci_sessions') || '[]'),
      audit: JSON.parse(localStorage.getItem('davinci_audit') || '[]'),
      config: JSON.parse(localStorage.getItem('davinci_config') || '{}'),
      timestamp: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `davinci_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();

    return { success: true, path: link.download };
  }

  async getAppVersion() {
    return '1.0.0-web';
  }

  // Initialiser les tables depuis la config
  async initTablesFromConfig(tables) {
    const existingTables = await this.getTables();

    for (const table of tables) {
      const exists = existingTables.find(t => t.id === table.id);
      if (!exists) {
        await this.createTable(table.name, table.type);
      }
    }
  }
}

// Créer une instance unique
const webAPI = new WebDatabaseAPI();

export default webAPI;
