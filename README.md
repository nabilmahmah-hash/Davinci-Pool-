# DAVINCI POOL - Application de Gestion de Salle de Billard/Snooker

Application desktop complète pour la gestion des sessions de jeu dans une salle de billard/snooker. Construite avec **Electron**, **React**, **Vite**, **Tailwind CSS** et **SQLite**.

## 📋 Fonctionnalités

### ✅ Gestion des Sessions
- Démarrage et arrêt de sessions sur plusieurs tables
- Enregistrement des joueurs (optionnel)
- Calcul automatique de la durée et du prix
- Sessions offertes avec raison facultative
- Attribution des sessions aux serveurs

### 📊 Rapports et Statistiques
- Historique complet des sessions avec filtres
- Rapport de fin de journée avec :
  - Chiffre d'affaires total
  - Revenus par serveur
  - Statistiques par table
  - Nombre de sessions offertes
- Export CSV et PDF

### 🔐 Sécurité et Traçabilité
- Authentification par nom + code PIN (4 chiffres)
- Rôles : Serveur et Administrateur
- Logs d'audit complets pour toutes les actions
- Sauvegarde automatique de la base de données

### ⚙️ Administration
- Gestion des utilisateurs (ajout/suppression)
- Gestion des tables (ajout/suppression)
- Configuration des tarifs via fichier JSON
- Visualisation des logs d'audit
- Sauvegarde manuelle de la base

### 💾 Stockage Local
- Base de données SQLite locale
- Aucune connexion Internet requise
- Sauvegardes automatiques configurables

---

## 🚀 Installation et Démarrage

### Prérequis

1. **Node.js** (version 18 ou supérieure)
   - Télécharger depuis : https://nodejs.org/
   - Vérifier l'installation : `node --version`

2. **npm** (installé automatiquement avec Node.js)
   - Vérifier : `npm --version`

### Installation sur Windows

#### Étape 1 : Télécharger le projet

Décompressez le dossier `davinci-pool` dans un emplacement de votre choix (ex: `C:\Users\VotreNom\davinci-pool`).

#### Étape 2 : Ouvrir un terminal

1. Ouvrez l'**Invite de commandes** ou **PowerShell**
2. Naviguez vers le dossier du projet :
   ```bash
   cd C:\Users\VotreNom\davinci-pool
   ```

#### Étape 3 : Installer les dépendances

```bash
npm install
```

Cette commande télécharge et installe toutes les bibliothèques nécessaires. Cela peut prendre quelques minutes.

#### Étape 4 : Lancer en mode développement

```bash
npm run dev
```

L'application se lancera automatiquement dans une nouvelle fenêtre.

**Code PIN par défaut :**
- **Admin** : nom = `Admin`, PIN = `0000`
- **Serveur 1** : nom = `Serveur 1`, PIN = `1234`

---

## 📦 Créer un Exécutable pour Windows

Pour créer un fichier `.exe` installable :

### Option 1 : Installateur NSIS (recommandé)

```bash
npm run package-win
```

Le fichier d'installation sera créé dans le dossier `dist-electron/`.

### Option 2 : Version Portable

```bash
npm run package-win-portable
```

Crée une version portable (sans installation) dans `dist-electron/`.

### Résultats

Après la compilation, vous trouverez :
- `DAVINCI POOL Setup 1.0.0.exe` - Installateur Windows
- `DAVINCI POOL 1.0.0.exe` - Version portable

---

## 🗂️ Structure du Projet

```
davinci-pool/
├── config/
│   └── sample-config.json       # Configuration de l'application
├── db/
│   └── schema.sql               # Schéma de la base de données
├── electron/
│   ├── main.js                  # Processus principal Electron
│   ├── preload.js               # Script preload (IPC)
│   └── database.js              # Gestion de la base de données SQLite
├── src/
│   ├── components/              # Composants React
│   │   ├── Login.jsx            # Écran de connexion
│   │   ├── Dashboard.jsx        # Tableau de bord principal
│   │   ├── TableCard.jsx        # Carte de table
│   │   ├── SessionManager.jsx   # Gestion des sessions
│   │   ├── History.jsx          # Historique
│   │   ├── Report.jsx           # Rapports
│   │   └── AdminPanel.jsx       # Panneau d'administration
│   ├── utils/
│   │   └── helpers.js           # Fonctions utilitaires
│   ├── App.jsx                  # Composant racine
│   ├── main.jsx                 # Point d'entrée React
│   └── index.css                # Styles globaux
├── package.json                 # Dépendances et scripts
├── vite.config.js               # Configuration Vite
├── tailwind.config.js           # Configuration Tailwind CSS
└── README.md                    # Ce fichier
```

---

## ⚙️ Configuration

### Fichier `config/sample-config.json`

Ce fichier permet de configurer :
- Le nombre et le type de tables
- Les tarifs par type de table
- La devise
- Les paramètres de sauvegarde automatique

**Exemple :**

```json
{
  "appName": "DAVINCI POOL",
  "language": "fr",
  "tables": [
    {
      "id": 1,
      "name": "Snooker Grand 1",
      "type": "snooker_grand"
    },
    {
      "id": 2,
      "name": "Snooker Mini 1",
      "type": "snooker_mini"
    }
  ],
  "pricing": {
    "snooker_grand": {
      "type": "per_minute",
      "rate": 0.5833,
      "display": "35 DH/heure"
    },
    "snooker_mini": {
      "type": "per_minute",
      "rate": 0.4167,
      "display": "25 DH/heure"
    }
  },
  "autoSave": {
    "enabled": true,
    "intervalMinutes": 30
  },
  "currency": "DH"
}
```

### Modification de la configuration

1. Ouvrez `config/sample-config.json` avec un éditeur de texte
2. Modifiez les valeurs selon vos besoins
3. Enregistrez le fichier
4. Relancez l'application

---

## 🗄️ Base de Données

### Emplacement

La base de données SQLite (`davinci_pool.db`) est stockée dans le dossier des données utilisateur :

**Windows :**
```
C:\Users\VotreNom\AppData\Roaming\davinci-pool\
```

### Tables principales

- **users** : Utilisateurs (serveurs et admin)
- **tables** : Configuration des tables de jeu
- **sessions** : Sessions de jeu
- **audit** : Logs d'audit
- **daily_reports** : Rapports archivés

### Sauvegarde manuelle

1. Allez dans **Administration** > **Système**
2. Cliquez sur **Créer une sauvegarde**

Les sauvegardes sont stockées dans :
```
C:\Users\VotreNom\AppData\Roaming\davinci-pool\backups\
```

### Restauration

Pour restaurer une sauvegarde :
1. Fermez l'application
2. Copiez le fichier de sauvegarde (`.db`)
3. Remplacez `davinci_pool.db` dans le dossier des données utilisateur
4. Relancez l'application

---

## 📤 Export de Données

### Export CSV

L'export CSV est disponible dans :
- **Historique** : Export des sessions filtrées
- **Rapport** : Export du rapport complet

Les fichiers sont sauvegardés dans :
```
C:\Users\VotreNom\AppData\Roaming\davinci-pool\exports\
```

### Export PDF

L'export PDF génère un rapport formaté avec :
- Statistiques globales
- Revenus par serveur
- Statistiques par table

---

## 👥 Gestion des Utilisateurs

### Créer un utilisateur

1. Connectez-vous en tant qu'**Admin**
2. Allez dans **Administration** > **Utilisateurs**
3. Remplissez le formulaire :
   - Nom
   - Rôle (Serveur ou Administrateur)
   - Code PIN (4 chiffres)
4. Cliquez sur **Créer l'utilisateur**

### Supprimer un utilisateur

1. Dans **Administration** > **Utilisateurs**
2. Cliquez sur **Supprimer** à côté de l'utilisateur
3. Confirmez la suppression

⚠️ **Attention** : Vous ne pouvez pas supprimer votre propre compte.

---

## 🎱 Gestion des Tables

### Ajouter une table

**Méthode 1 : Via le fichier de configuration**

1. Ouvrez `config/sample-config.json`
2. Ajoutez une nouvelle table dans le tableau `tables` :
   ```json
   {
     "id": 5,
     "name": "Snooker Grand 3",
     "type": "snooker_grand"
   }
   ```
3. Relancez l'application

**Méthode 2 : Via l'interface d'administration**

1. Connectez-vous en tant qu'**Admin**
2. Allez dans **Administration** > **Tables**
3. Remplissez le formulaire
4. Cliquez sur **Créer la table**

### Supprimer une table

1. Dans **Administration** > **Tables**
2. Cliquez sur **Supprimer** à côté de la table
3. Confirmez la suppression

---

## 🎯 Utilisation Quotidienne

### 1. Démarrer une Session

1. Sur la page **Tables**, trouvez la table disponible
2. Cliquez sur **Démarrer une session**
3. Remplissez les informations (optionnel) :
   - Nom du joueur 1
   - Nom du joueur 2
   - Serveur assigné
4. Cliquez sur **Démarrer**

La table passe en statut **En cours** avec un indicateur visuel.

### 2. Arrêter une Session

1. Cliquez sur **Arrêter la session** sur la table active
2. Vérifiez les informations :
   - Durée calculée
   - Prix estimé
3. Si la session est offerte :
   - Cochez **Session offerte**
   - Ajoutez une raison (optionnel)
4. Cliquez sur **Arrêter**

Le prix est calculé automatiquement selon la durée et le tarif configuré.

### 3. Consulter l'Historique

1. Allez dans **Historique**
2. Sélectionnez une date
3. Filtrez par serveur (optionnel)
4. Exportez en CSV si nécessaire

### 4. Générer un Rapport

1. Allez dans **Rapport**
2. Sélectionnez une date
3. Consultez :
   - Chiffre d'affaires total
   - Revenus par serveur
   - Statistiques par table
4. Exportez en CSV ou PDF

### 5. Clôturer la Journée

⚠️ **Réservé aux administrateurs**

1. Dans **Rapport**, vérifiez les données du jour
2. Cliquez sur **Clôturer la journée**
3. Confirmez l'action

Cette action archive le rapport et est irréversible.

---

## 🛠️ Scripts npm Disponibles

| Commande | Description |
|----------|-------------|
| `npm run dev` | Lance l'application en mode développement |
| `npm run build` | Compile l'application React pour la production |
| `npm run preview` | Prévisualise la version compilée |
| `npm start` | Lance l'application Electron en mode production |
| `npm run package-win` | Crée un installateur Windows (.exe) |
| `npm run package-win-portable` | Crée une version portable Windows |

---

## 🔧 Dépannage

### L'application ne démarre pas

1. Vérifiez que Node.js est installé : `node --version`
2. Réinstallez les dépendances : `npm install`
3. Essayez de supprimer `node_modules` et `package-lock.json`, puis réinstallez

### Erreur de base de données

1. Vérifiez que le fichier `db/schema.sql` existe
2. Supprimez la base de données et relancez l'application pour la recréer
3. Restaurez une sauvegarde si nécessaire

### Les tables ne s'affichent pas

1. Vérifiez le fichier `config/sample-config.json`
2. Assurez-vous que le tableau `tables` contient au moins une table
3. Relancez l'application

### Problème de compilation

1. Vérifiez que vous avez les droits d'administrateur
2. Désactivez temporairement l'antivirus
3. Utilisez la version LTS de Node.js

---

## 📖 Guide de Déploiement Rapide

### Pour le propriétaire de la salle

1. **Première installation**
   - Installez Node.js depuis https://nodejs.org/
   - Décompressez le dossier `davinci-pool`
   - Ouvrez un terminal dans le dossier
   - Exécutez `npm install`
   - Configurez vos tables dans `config/sample-config.json`

2. **Lancement quotidien**
   - Ouvrez un terminal dans le dossier du projet
   - Exécutez `npm run dev`
   - Connectez-vous avec vos identifiants

3. **Ou utilisez l'exécutable**
   - Générez l'exécutable avec `npm run package-win`
   - Installez l'application sur votre PC
   - Lancez **DAVINCI POOL** depuis le menu Démarrer
   - Plus besoin de terminal !

---

## 📚 Bibliothèques Utilisées

### Frontend
- **React** : Framework UI moderne
- **Vite** : Build tool ultra-rapide
- **Tailwind CSS** : Framework CSS utilitaire

### Backend
- **Electron** : Framework pour applications desktop
- **better-sqlite3** : Driver SQLite synchrone et performant
- **papaparse** : Parsing et génération CSV
- **pdfkit** : Génération de PDF

### Pourquoi ces choix ?

- **better-sqlite3** : Meilleure performance que les alternatives asynchrones pour une DB locale
- **Electron IPC** : Communication sécurisée entre main et renderer process
- **SQLite** : Base de données légère, sans serveur, parfaite pour une application locale
- **Vite** : Build extrêmement rapide en développement

---

## 🔒 Sécurité

- Les codes PIN sont stockés en texte clair (pour simplifier le reset)
- L'application fonctionne 100% hors ligne
- Aucune donnée n'est envoyée sur Internet
- Les logs d'audit enregistrent toutes les actions critiques

⚠️ **Recommandation** : Changez les codes PIN par défaut lors de la première utilisation.

---

## 📞 Support

Pour toute question ou problème :
1. Consultez ce README
2. Vérifiez les logs d'audit dans l'application
3. Contactez votre développeur

---

## 📝 Licence

MIT License - Libre d'utilisation et de modification.

---

## 🎉 Bon Usage !

L'application **DAVINCI POOL** est maintenant prête à gérer votre salle de billard/snooker de manière professionnelle et efficace.

**Bonne gestion !** 🎱
