# 🏗️ Architecture - DAVINCI POOL

Documentation technique de l'architecture de l'application.

---

## 📁 Structure Complète du Projet

```
davinci-pool/
│
├── 📄 package.json                 # Dépendances et scripts npm
├── 📄 vite.config.js               # Configuration Vite
├── 📄 tailwind.config.js           # Configuration Tailwind CSS
├── 📄 postcss.config.js            # Configuration PostCSS
├── 📄 electron-builder.yml         # Configuration de build Electron
├── 📄 .gitignore                   # Fichiers à ignorer par Git
│
├── 📄 README.md                    # Documentation principale
├── 📄 QUICK_START.md               # Guide de démarrage rapide
├── 📄 DEPLOYMENT_GUIDE.md          # Guide de déploiement
├── 📄 ARCHITECTURE.md              # Ce fichier
│
├── 📂 config/
│   └── 📄 sample-config.json       # Configuration de l'application
│
├── 📂 db/
│   └── 📄 schema.sql               # Schéma de base de données SQLite
│
├── 📂 electron/
│   ├── 📄 main.js                  # Processus principal Electron
│   ├── 📄 preload.js               # Script preload (IPC bridge)
│   └── 📄 database.js              # Gestionnaire de base de données
│
├── 📂 src/
│   ├── 📄 main.jsx                 # Point d'entrée React
│   ├── 📄 App.jsx                  # Composant racine
│   ├── 📄 index.css                # Styles globaux (Tailwind)
│   │
│   ├── 📂 components/
│   │   ├── 📄 Login.jsx            # Écran de connexion
│   │   ├── 📄 Dashboard.jsx        # Tableau de bord principal
│   │   ├── 📄 TableCard.jsx        # Carte de table de jeu
│   │   ├── 📄 SessionManager.jsx   # Modal de gestion des sessions
│   │   ├── 📄 History.jsx          # Historique des sessions
│   │   ├── 📄 Report.jsx           # Rapports de fin de journée
│   │   └── 📄 AdminPanel.jsx       # Panneau d'administration
│   │
│   └── 📂 utils/
│       └── 📄 helpers.js           # Fonctions utilitaires
│
├── 📄 index.html                   # Point d'entrée HTML
│
└── 📂 dist/                        # Build React (généré)
    └── 📂 dist-electron/           # Build Electron (généré)
```

---

## 🔧 Stack Technique

### Frontend

| Technologie | Version | Rôle |
|-------------|---------|------|
| **React** | 18.2+ | Framework UI |
| **Vite** | 5.0+ | Build tool et dev server |
| **Tailwind CSS** | 3.4+ | Framework CSS utilitaire |
| **PostCSS** | 8.4+ | Processeur CSS |

### Desktop

| Technologie | Version | Rôle |
|-------------|---------|------|
| **Electron** | 28.2+ | Framework desktop |
| **electron-builder** | 24.9+ | Packaging et build |

### Base de Données

| Technologie | Version | Rôle |
|-------------|---------|------|
| **SQLite** | 3.x | Base de données locale |
| **better-sqlite3** | 9.4+ | Driver SQLite synchrone |

### Utilitaires

| Technologie | Rôle |
|-------------|------|
| **papaparse** | Parsing et génération CSV |
| **pdfkit** | Génération de PDF |
| **date-fns** | Manipulation de dates |

---

## 🏛️ Architecture Multi-Process

### Processus Principal (Main Process)

**Fichier : `electron/main.js`**

**Responsabilités :**
- Créer et gérer la fenêtre principale
- Gérer le cycle de vie de l'application
- Charger la configuration
- Initialiser la base de données
- Gérer les IPC handlers
- Exporter CSV et PDF

**Technologies :**
- Node.js pur
- Electron API
- Accès complet au système de fichiers

### Processus de Rendu (Renderer Process)

**Fichiers : `src/**/*.jsx`**

**Responsabilités :**
- Interface utilisateur React
- Logique métier frontend
- Communication avec le main process via IPC

**Technologies :**
- React
- Tailwind CSS
- API Electron limitée (via preload)

### Script Preload

**Fichier : `electron/preload.js`**

**Rôle :** Bridge sécurisé entre main et renderer

**Méthode :**
- Expose une API via `contextBridge`
- Appelle les handlers IPC du main process
- Isolé du renderer pour la sécurité

---

## 🗄️ Architecture de la Base de Données

### Schéma

```sql
┌─────────────┐
│   users     │
├─────────────┤
│ id          │ PK
│ name        │
│ role        │
│ pin         │
│ active      │
└─────────────┘
       ▲
       │ FK (server_id, created_by, closed_by)
       │
┌─────────────┐         ┌─────────────┐
│  sessions   │────────▶│   tables    │
├─────────────┤         ├─────────────┤
│ id          │ PK      │ id          │ PK
│ table_id    │ FK ────▶│ name        │
│ joueur1     │         │ type        │
│ joueur2     │         │ status      │
│ server_id   │ FK      │ current_... │
│ start_time  │         └─────────────┘
│ end_time    │
│ duration_min│
│ price       │
│ offered     │
│ session_date│
└─────────────┘
       │
       │
       ▼
┌─────────────┐         ┌─────────────┐
│   audit     │         │daily_reports│
├─────────────┤         ├─────────────┤
│ id          │ PK      │ id          │ PK
│ user_id     │ FK      │ report_date │
│ action      │         │ total_...   │
│ details     │         │ details     │
│ timestamp   │         └─────────────┘
└─────────────┘
```

### Tables

1. **users** : Comptes utilisateurs (serveurs et admin)
2. **tables** : Configuration des tables de jeu
3. **sessions** : Sessions de jeu avec calcul de prix
4. **audit** : Logs de traçabilité
5. **daily_reports** : Rapports archivés
6. **config** : Configuration en base (optionnel)

### Index

- `idx_sessions_date` : Optimise les requêtes par date
- `idx_sessions_table` : Optimise les requêtes par table
- `idx_sessions_server` : Optimise les requêtes par serveur
- `idx_audit_timestamp` : Optimise les logs d'audit
- `idx_audit_user` : Optimise les logs par utilisateur

### Triggers

- `update_users_timestamp` : Met à jour automatiquement `updated_at`
- `update_tables_timestamp` : Met à jour automatiquement `updated_at`
- `update_sessions_timestamp` : Met à jour automatiquement `updated_at`
- `update_config_timestamp` : Met à jour automatiquement `updated_at`

---

## 🔄 Flux de Données

### 1. Démarrage de Session

```
User Action (UI)
    │
    ▼
SessionManager.jsx
    │ handleStartSession()
    ▼
window.electronAPI.createSession()
    │
    ▼
IPC Renderer → Main Process
    │
    ▼
database.js → createSession()
    │
    ▼
SQLite INSERT INTO sessions
    │
    ▼
database.js → updateTableStatus()
    │
    ▼
SQLite UPDATE tables SET status='running'
    │
    ▼
database.js → logAudit()
    │
    ▼
IPC Response → Renderer
    │
    ▼
UI Update (refresh)
```

### 2. Arrêt de Session

```
User Action (UI)
    │
    ▼
SessionManager.jsx
    │ handleEndSession()
    │ Calculate: duration, price
    ▼
window.electronAPI.endSession()
    │
    ▼
IPC Renderer → Main Process
    │
    ▼
database.js → endSession()
    │
    ▼
SQLite UPDATE sessions SET end_time, duration_min, price
    │
    ▼
database.js → updateTableStatus()
    │
    ▼
SQLite UPDATE tables SET status='available'
    │
    ▼
database.js → logAudit()
    │
    ▼
IPC Response → Renderer
    │
    ▼
UI Update (refresh)
```

### 3. Génération de Rapport

```
User Action (UI)
    │
    ▼
Report.jsx
    │ loadReport()
    ▼
Promise.all([
    getDailyStats(),
    getRevenueByServer(),
    getTableStats()
])
    │
    ▼
IPC Renderer → Main Process
    │
    ▼
database.js → Complex SQL Queries
    │
    ▼
SQLite SELECT with JOINs and GROUP BY
    │
    ▼
IPC Response → Renderer
    │
    ▼
UI Display (tables, charts, stats)
```

---

## 🔐 Sécurité

### Context Isolation

- **Activé** : `contextIsolation: true`
- Le renderer n'a pas accès direct à Node.js
- Communication via `contextBridge` uniquement

### Node Integration

- **Désactivé** : `nodeIntegration: false`
- Empêche l'exécution de code Node.js arbitraire dans le renderer

### Sandbox

- **Désactivé** : `sandbox: false` (pour better-sqlite3)
- SQLite nécessite un accès natif

### IPC Sécurisé

- Tous les appels passent par `ipcMain.handle()`
- Validation des paramètres côté main
- Pas d'exposition directe de la DB au renderer

---

## 📦 Build et Packaging

### Mode Développement

```bash
npm run dev
```

**Processus :**
1. Vite démarre le dev server sur `localhost:5173`
2. Electron charge l'URL du dev server
3. Hot Module Replacement (HMR) activé
4. DevTools ouvert automatiquement

### Build Production

```bash
npm run build
```

**Processus :**
1. Vite compile React → `dist/`
2. Optimisation et minification
3. Génération des assets statiques

### Packaging Windows

```bash
npm run package-win
```

**Processus :**
1. Build React (`npm run build`)
2. electron-builder compile Electron
3. Création de l'installateur NSIS
4. Output : `dist-electron/DAVINCI POOL Setup 1.0.0.exe`

**Contenu du package :**
- Application Electron
- Node.js embarqué
- Chromium embarqué
- Fichiers dist/ (React build)
- Fichiers config/
- Fichiers db/ (schéma)

---

## 🔌 API IPC

### Users

- `db:getUsers` → Liste des utilisateurs
- `db:getUserById` → Utilisateur par ID
- `db:authenticateUser` → Authentification
- `db:createUser` → Créer un utilisateur
- `db:updateUser` → Modifier un utilisateur
- `db:deleteUser` → Supprimer (soft delete)

### Tables

- `db:getTables` → Liste des tables
- `db:getTableById` → Table par ID
- `db:createTable` → Créer une table
- `db:updateTableStatus` → Changer le statut
- `db:deleteTable` → Supprimer une table

### Sessions

- `db:getSessions` → Liste des sessions (avec filtres)
- `db:getSessionById` → Session par ID
- `db:createSession` → Démarrer une session
- `db:endSession` → Arrêter une session
- `db:getActiveSession` → Session active d'une table
- `db:getTodaySessions` → Sessions du jour

### Rapports

- `db:getDailyStats` → Statistiques quotidiennes
- `db:getRevenueByServer` → Revenus par serveur
- `db:getTableStats` → Statistiques par table
- `db:closeDailyReport` → Clôturer et archiver

### Audit

- `db:logAudit` → Enregistrer un log
- `db:getAuditLogs` → Récupérer les logs

### Système

- `config:load` → Charger la config
- `export:csv` → Exporter en CSV
- `export:pdf` → Exporter en PDF
- `system:backup` → Sauvegarder la DB
- `system:version` → Version de l'app

---

## 🎨 Architecture UI

### Composants Hiérarchie

```
App.jsx
│
├── Login.jsx (si non connecté)
│
└── Dashboard.jsx (si connecté)
    │
    ├── Navigation (Tabs)
    │
    ├── Tables View
    │   └── TableCard.jsx (x N)
    │       └── SessionManager.jsx (Modal)
    │
    ├── History View
    │   └── History.jsx
    │       ├── Filtres
    │       ├── Stats Summary
    │       └── Table de sessions
    │
    ├── Report View
    │   └── Report.jsx
    │       ├── Filtres
    │       ├── Stats globales
    │       ├── Revenus par serveur
    │       └── Stats par table
    │
    └── Admin View (si role = admin)
        └── AdminPanel.jsx
            ├── Tab Users
            ├── Tab Tables
            ├── Tab Audit
            └── Tab System
```

### État Global

**Pas de Redux / Context API nécessaire**

- État géré localement dans chaque composant
- Communication via props et callbacks
- Rechargement des données via `useEffect` et refresh

**Pourquoi ?**
- Application simple avec peu d'état partagé
- L'utilisateur connecté est passé en prop
- Chaque vue gère son propre état

---

## 🧪 Points d'Extension

### Ajouter un Nouveau Type de Table

1. Modifier `config/sample-config.json` :
   ```json
   {
     "pricing": {
       "nouveau_type": {
         "rate": 0.X,
         "display": "XX DH/heure"
       }
     }
   }
   ```

2. Ajouter la table dans la config

3. Relancer l'app

### Ajouter un Nouveau Rapport

1. Créer une fonction SQL dans `database.js`
2. Ajouter un IPC handler dans `main.js`
3. Exposer l'API dans `preload.js`
4. Créer un composant React
5. Ajouter dans `Report.jsx`

### Ajouter une Nouvelle Action Audit

1. Modifier `database.js` → `logAudit()`
2. Appeler depuis le handler IPC concerné

---

## 📊 Performance

### Optimisations

- **SQLite synchrone** : Meilleure performance pour une DB locale
- **Index DB** : Requêtes optimisées
- **React memo** : Optionnel (non implémenté, pas nécessaire)
- **Vite HMR** : Rechargement ultra-rapide en dev

### Limitations

- **Sessions concurrentes** : 1 utilisateur par installation
- **Taille DB** : Illimitée (SQLite supporte TB de données)
- **Tables max** : Illimité (UI limitée à ~20 pour UX)

---

## 🐛 Debugging

### Logs

**Côté main :**
```javascript
console.log() // Visible dans le terminal
```

**Côté renderer :**
```javascript
console.log() // Visible dans DevTools (F12)
```

### DevTools

En mode développement :
- DevTools ouverts automatiquement
- Inspect Element, Console, Network, etc.

En production :
- Désactivé par défaut
- Activer avec `Ctrl+Shift+I`

### Base de Données

**Inspecter la DB :**
1. Télécharger [DB Browser for SQLite](https://sqlitebrowser.org/)
2. Ouvrir `davinci_pool.db`
3. Explorer les tables, données, index

---

## 📝 Conventions de Code

### Nommage

- **Composants React** : PascalCase (`TableCard.jsx`)
- **Fonctions** : camelCase (`handleStartSession`)
- **Constantes** : UPPER_SNAKE_CASE (`MAX_TABLES`)
- **Fichiers** : kebab-case ou PascalCase selon le type

### Structure

- Un composant par fichier
- Imports en haut, exports en bas
- Props destructurées
- Fonctions utilitaires dans `utils/helpers.js`

---

## 🚀 Évolutions Futures Possibles

1. **Multi-utilisateurs** : Plusieurs caisses synchronisées
2. **Statistiques avancées** : Graphiques, tendances
3. **Impression** : Tickets de caisse, factures
4. **Réservations** : Système de booking
5. **Gestion de stock** : Boissons, accessoires
6. **Mode sombre** : Thème dark
7. **Multilingue** : Support de plusieurs langues
8. **Cloud backup** : Sauvegarde en ligne
9. **API REST** : Pour intégration externe
10. **Mobile app** : Version iOS/Android (React Native)

---

**DAVINCI POOL - Architecture simple, robuste et évolutive** 🏗️
