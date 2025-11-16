-- DAVINCI POOL - Database Schema
-- SQLite Database Schema pour la gestion des sessions de billard/snooker

-- Table: users
-- Stockage des utilisateurs (serveurs et admin)
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('server', 'admin')),
    pin TEXT NOT NULL,
    active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Table: tables
-- Stockage des tables de jeu (billard/snooker)
CREATE TABLE IF NOT EXISTS tables (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL,
    status TEXT DEFAULT 'available' CHECK(status IN ('available', 'running', 'maintenance')),
    current_session_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (current_session_id) REFERENCES sessions(id)
);

-- Table: sessions
-- Stockage des sessions de jeu
CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    table_id INTEGER NOT NULL,
    joueur1 TEXT,
    joueur2 TEXT,
    server_id INTEGER,
    start_time DATETIME NOT NULL,
    end_time DATETIME,
    duration_min INTEGER,
    price REAL DEFAULT 0,
    offered INTEGER DEFAULT 0,
    offer_reason TEXT,
    note TEXT,
    session_date DATE NOT NULL,
    created_by INTEGER,
    closed_by INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (table_id) REFERENCES tables(id),
    FOREIGN KEY (server_id) REFERENCES users(id),
    FOREIGN KEY (created_by) REFERENCES users(id),
    FOREIGN KEY (closed_by) REFERENCES users(id)
);

-- Table: audit
-- Logs d'audit pour traçabilité
CREATE TABLE IF NOT EXISTS audit (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    action TEXT NOT NULL,
    details TEXT,
    entity_type TEXT,
    entity_id INTEGER,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Table: config
-- Configuration stockée en base (optionnel, complément au config.json)
CREATE TABLE IF NOT EXISTS config (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    description TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Table: daily_reports
-- Rapports de fin de journée archivés
CREATE TABLE IF NOT EXISTS daily_reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    report_date DATE NOT NULL UNIQUE,
    total_revenue REAL DEFAULT 0,
    total_sessions INTEGER DEFAULT 0,
    total_offered INTEGER DEFAULT 0,
    total_duration_min INTEGER DEFAULT 0,
    details TEXT,
    closed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    closed_by INTEGER,
    FOREIGN KEY (closed_by) REFERENCES users(id)
);

-- Index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_sessions_date ON sessions(session_date);
CREATE INDEX IF NOT EXISTS idx_sessions_table ON sessions(table_id);
CREATE INDEX IF NOT EXISTS idx_sessions_server ON sessions(server_id);
CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON audit(timestamp);
CREATE INDEX IF NOT EXISTS idx_audit_user ON audit(user_id);
CREATE INDEX IF NOT EXISTS idx_daily_reports_date ON daily_reports(report_date);

-- Insertion de l'utilisateur admin par défaut
INSERT OR IGNORE INTO users (id, name, role, pin, active)
VALUES (1, 'Admin', 'admin', '0000', 1);

-- Insertion d'un serveur exemple
INSERT OR IGNORE INTO users (id, name, role, pin, active)
VALUES (2, 'Serveur 1', 'server', '1234', 1);

-- Insertion des configurations par défaut
INSERT OR IGNORE INTO config (key, value, description)
VALUES ('app_version', '1.0.0', 'Version de l''application');

INSERT OR IGNORE INTO config (key, value, description)
VALUES ('last_backup', '', 'Date de la dernière sauvegarde');

INSERT OR IGNORE INTO config (key, value, description)
VALUES ('current_day', date('now'), 'Jour courant pour le suivi');

-- Triggers pour mettre à jour updated_at automatiquement
CREATE TRIGGER IF NOT EXISTS update_users_timestamp
AFTER UPDATE ON users
BEGIN
    UPDATE users SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS update_tables_timestamp
AFTER UPDATE ON tables
BEGIN
    UPDATE tables SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS update_sessions_timestamp
AFTER UPDATE ON sessions
BEGIN
    UPDATE sessions SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS update_config_timestamp
AFTER UPDATE ON config
BEGIN
    UPDATE config SET updated_at = CURRENT_TIMESTAMP WHERE key = NEW.key;
END;
