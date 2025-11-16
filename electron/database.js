// database.js - Gestion de la base de données SQLite avec better-sqlite3
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { app } from 'electron';

let db = null;

/**
 * Initialise la base de données
 * Crée le fichier DB s'il n'existe pas et applique le schéma
 */
export function initDatabase() {
  try {
    const userDataPath = app.getPath('userData');
    const dbPath = path.join(userDataPath, 'davinci_pool.db');

    console.log('Initializing database at:', dbPath);

    // Créer la connexion
    db = new Database(dbPath, { verbose: console.log });
    db.pragma('journal_mode = WAL'); // Write-Ahead Logging pour meilleures perfs

    // Charger et exécuter le schéma
    const schemaPath = app.isPackaged
      ? path.join(process.resourcesPath, 'db', 'schema.sql')
      : path.join(process.cwd(), 'db', 'schema.sql');

    if (fs.existsSync(schemaPath)) {
      const schema = fs.readFileSync(schemaPath, 'utf-8');
      db.exec(schema);
      console.log('Database schema applied successfully');
    } else {
      console.warn('Schema file not found, database may not be properly initialized');
    }

    return db;
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
}

/**
 * Retourne l'instance de la base de données
 */
export function getDatabase() {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

/**
 * Ferme la connexion à la base de données
 */
export function closeDatabase() {
  if (db) {
    db.close();
    db = null;
    console.log('Database closed');
  }
}

// ============ USERS ============

export function getUsers() {
  const stmt = db.prepare('SELECT * FROM users WHERE active = 1 ORDER BY name');
  return stmt.all();
}

export function getUserById(id) {
  const stmt = db.prepare('SELECT * FROM users WHERE id = ?');
  return stmt.get(id);
}

export function authenticateUser(name, pin) {
  const stmt = db.prepare('SELECT * FROM users WHERE name = ? AND pin = ? AND active = 1');
  return stmt.get(name, pin);
}

export function createUser(name, role, pin) {
  const stmt = db.prepare('INSERT INTO users (name, role, pin) VALUES (?, ?, ?)');
  const result = stmt.run(name, role, pin);
  return result.lastInsertRowid;
}

export function updateUser(id, data) {
  const fields = [];
  const values = [];

  if (data.name !== undefined) {
    fields.push('name = ?');
    values.push(data.name);
  }
  if (data.pin !== undefined) {
    fields.push('pin = ?');
    values.push(data.pin);
  }
  if (data.active !== undefined) {
    fields.push('active = ?');
    values.push(data.active);
  }

  values.push(id);

  const stmt = db.prepare(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`);
  return stmt.run(...values);
}

export function deleteUser(id) {
  const stmt = db.prepare('UPDATE users SET active = 0 WHERE id = ?');
  return stmt.run(id);
}

// ============ TABLES ============

export function getTables() {
  const stmt = db.prepare('SELECT * FROM tables ORDER BY name');
  return stmt.all();
}

export function getTableById(id) {
  const stmt = db.prepare('SELECT * FROM tables WHERE id = ?');
  return stmt.get(id);
}

export function createTable(name, type) {
  const stmt = db.prepare('INSERT INTO tables (name, type) VALUES (?, ?)');
  const result = stmt.run(name, type);
  return result.lastInsertRowid;
}

export function updateTableStatus(id, status, currentSessionId = null) {
  const stmt = db.prepare('UPDATE tables SET status = ?, current_session_id = ? WHERE id = ?');
  return stmt.run(status, currentSessionId, id);
}

export function deleteTable(id) {
  const stmt = db.prepare('DELETE FROM tables WHERE id = ?');
  return stmt.run(id);
}

export function initTablesFromConfig(tables) {
  const existingTables = getTables();

  tables.forEach(table => {
    const exists = existingTables.find(t => t.id === table.id);
    if (!exists) {
      const stmt = db.prepare('INSERT INTO tables (id, name, type) VALUES (?, ?, ?)');
      stmt.run(table.id, table.name, table.type);
    }
  });
}

// ============ SESSIONS ============

export function getSessions(filters = {}) {
  let query = 'SELECT s.*, t.name as table_name, u.name as server_name FROM sessions s LEFT JOIN tables t ON s.table_id = t.id LEFT JOIN users u ON s.server_id = u.id';
  const conditions = [];
  const params = [];

  if (filters.date) {
    conditions.push('s.session_date = ?');
    params.push(filters.date);
  }

  if (filters.tableId) {
    conditions.push('s.table_id = ?');
    params.push(filters.tableId);
  }

  if (filters.serverId) {
    conditions.push('s.server_id = ?');
    params.push(filters.serverId);
  }

  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }

  query += ' ORDER BY s.start_time DESC';

  const stmt = db.prepare(query);
  return stmt.all(...params);
}

export function getSessionById(id) {
  const stmt = db.prepare('SELECT * FROM sessions WHERE id = ?');
  return stmt.get(id);
}

export function createSession(data) {
  const stmt = db.prepare(`
    INSERT INTO sessions (table_id, joueur1, joueur2, server_id, start_time, session_date, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(
    data.tableId,
    data.joueur1 || null,
    data.joueur2 || null,
    data.serverId || null,
    data.startTime,
    data.sessionDate,
    data.userId
  );

  return result.lastInsertRowid;
}

export function endSession(id, endTime, durationMin, price, userId, offered = 0, offerReason = null) {
  const stmt = db.prepare(`
    UPDATE sessions
    SET end_time = ?, duration_min = ?, price = ?, closed_by = ?, offered = ?, offer_reason = ?
    WHERE id = ?
  `);

  return stmt.run(endTime, durationMin, price, userId, offered, offerReason, id);
}

export function getActiveSession(tableId) {
  const stmt = db.prepare('SELECT * FROM sessions WHERE table_id = ? AND end_time IS NULL ORDER BY start_time DESC LIMIT 1');
  return stmt.get(tableId);
}

export function getTodaySessions() {
  const today = new Date().toISOString().split('T')[0];
  return getSessions({ date: today });
}

// ============ AUDIT ============

export function logAudit(userId, action, details, entityType = null, entityId = null) {
  const stmt = db.prepare(`
    INSERT INTO audit (user_id, action, details, entity_type, entity_id)
    VALUES (?, ?, ?, ?, ?)
  `);

  return stmt.run(userId, action, details, entityType, entityId);
}

export function getAuditLogs(filters = {}) {
  let query = 'SELECT a.*, u.name as user_name FROM audit a LEFT JOIN users u ON a.user_id = u.id';
  const conditions = [];
  const params = [];

  if (filters.userId) {
    conditions.push('a.user_id = ?');
    params.push(filters.userId);
  }

  if (filters.date) {
    conditions.push('DATE(a.timestamp) = ?');
    params.push(filters.date);
  }

  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }

  query += ' ORDER BY a.timestamp DESC LIMIT 1000';

  const stmt = db.prepare(query);
  return stmt.all(...params);
}

// ============ RAPPORTS ============

export function getDailyStats(date) {
  const today = date || new Date().toISOString().split('T')[0];

  const stmt = db.prepare(`
    SELECT
      COUNT(*) as total_sessions,
      SUM(CASE WHEN offered = 0 THEN price ELSE 0 END) as total_revenue,
      SUM(CASE WHEN offered = 1 THEN 1 ELSE 0 END) as total_offered,
      SUM(duration_min) as total_duration
    FROM sessions
    WHERE session_date = ? AND end_time IS NOT NULL
  `);

  return stmt.get(today);
}

export function getRevenueByServer(date) {
  const today = date || new Date().toISOString().split('T')[0];

  const stmt = db.prepare(`
    SELECT
      u.name as server_name,
      u.id as server_id,
      COUNT(*) as sessions_count,
      SUM(CASE WHEN s.offered = 0 THEN s.price ELSE 0 END) as revenue
    FROM sessions s
    LEFT JOIN users u ON s.server_id = u.id
    WHERE s.session_date = ? AND s.end_time IS NOT NULL
    GROUP BY u.id, u.name
    ORDER BY revenue DESC
  `);

  return stmt.all(today);
}

export function getTableStats(date) {
  const today = date || new Date().toISOString().split('T')[0];

  const stmt = db.prepare(`
    SELECT
      t.name as table_name,
      t.id as table_id,
      t.type,
      COUNT(*) as sessions_count,
      SUM(s.duration_min) as total_duration,
      SUM(CASE WHEN s.offered = 0 THEN s.price ELSE 0 END) as revenue
    FROM sessions s
    JOIN tables t ON s.table_id = t.id
    WHERE s.session_date = ? AND s.end_time IS NOT NULL
    GROUP BY t.id, t.name, t.type
    ORDER BY revenue DESC
  `);

  return stmt.all(today);
}

export function closeDailyReport(date, userId) {
  const stats = getDailyStats(date);
  const revenueByServer = getRevenueByServer(date);
  const tableStats = getTableStats(date);

  const details = JSON.stringify({
    revenueByServer,
    tableStats
  });

  const stmt = db.prepare(`
    INSERT OR REPLACE INTO daily_reports
    (report_date, total_revenue, total_sessions, total_offered, total_duration_min, details, closed_by)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    date,
    stats.total_revenue || 0,
    stats.total_sessions || 0,
    stats.total_offered || 0,
    stats.total_duration || 0,
    details,
    userId
  );

  return stats;
}

// ============ CONFIG ============

export function getConfig(key) {
  const stmt = db.prepare('SELECT value FROM config WHERE key = ?');
  const result = stmt.get(key);
  return result ? result.value : null;
}

export function setConfig(key, value, description = null) {
  const stmt = db.prepare(`
    INSERT OR REPLACE INTO config (key, value, description)
    VALUES (?, ?, ?)
  `);

  return stmt.run(key, value, description);
}

// ============ BACKUP ============

export function backupDatabase(backupPath) {
  return db.backup(backupPath);
}
