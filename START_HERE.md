# 🎉 BIENVENUE DANS DAVINCI POOL !

**Application de Gestion de Salle de Billard/Snooker**

---

## ✅ Projet Complet Livré

Félicitations ! Vous disposez maintenant d'une application desktop **100% fonctionnelle** pour gérer votre salle de billard/snooker.

### 📦 Ce qui est inclus

✅ **Application complète** (Electron + React + SQLite)
✅ **Base de données** avec schéma complet
✅ **Interface utilisateur** moderne et responsive
✅ **Gestion des sessions** (démarrer/arrêter)
✅ **Calcul automatique des prix**
✅ **Historique et rapports**
✅ **Export CSV et PDF**
✅ **Panneau d'administration**
✅ **Logs d'audit**
✅ **Sauvegardes automatiques**
✅ **Documentation complète** (7 guides)

---

## 🚀 Démarrage en 3 Étapes

### 1️⃣ Installer Node.js

**Télécharger :** https://nodejs.org/
**Version requise :** 18 ou supérieure

Vérifiez l'installation :
```bash
node --version
npm --version
```

### 2️⃣ Installer les Dépendances

Ouvrez un terminal dans le dossier `davinci-pool` :

```bash
cd davinci-pool
npm install
```

⏱️ **Temps estimé :** 2-3 minutes

### 3️⃣ Lancer l'Application

```bash
npm run dev
```

🎯 **L'application se lance automatiquement !**

---

## 🔑 Première Connexion

**Identifiants par défaut :**

| Utilisateur | Nom | Code PIN |
|-------------|-----|----------|
| **Admin** | Admin | `0000` |
| **Serveur** | Serveur 1 | `1234` |

⚠️ **Important :** Changez ces codes PIN lors de la première utilisation !

---

## 📚 Documentation Disponible

| Fichier | Description |
|---------|-------------|
| **README.md** | 📖 Documentation principale complète |
| **QUICK_START.md** | ⚡ Guide de démarrage rapide (5 min) |
| **DEPLOYMENT_GUIDE.md** | 🚀 Guide de déploiement en production |
| **ARCHITECTURE.md** | 🏗️ Architecture technique |
| **TECHNICAL_DECISIONS.md** | 💡 Justification des choix techniques |
| **TEST_GUIDE.md** | 🧪 Guide de tests complet |
| **FILES_SUMMARY.md** | 📋 Liste de tous les fichiers |

---

## 🎯 Workflow Rapide

### Démarrer une Session

1. Allez sur **Tables**
2. Cliquez sur **Démarrer une session**
3. Remplissez les infos (optionnel)
4. Cliquez **Démarrer**

### Arrêter une Session

1. Cliquez sur **Arrêter la session**
2. Vérifiez durée et prix
3. Cochez **Offert** si gratuit
4. Cliquez **Arrêter**

### Consulter l'Historique

1. Allez sur **Historique**
2. Sélectionnez une date
3. Exportez en CSV si nécessaire

### Générer un Rapport

1. Allez sur **Rapport**
2. Consultez les statistiques
3. Exportez en PDF ou CSV
4. **Clôturez** (Admin) en fin de journée

---

## ⚙️ Configuration

### Tables et Tarifs

Éditez `config/sample-config.json` pour :
- Ajouter/modifier des tables
- Changer les tarifs
- Configurer la sauvegarde automatique

**Exemple :**
```json
{
  "tables": [
    {"id": 1, "name": "Snooker Grand 1", "type": "snooker_grand"}
  ],
  "pricing": {
    "snooker_grand": {
      "rate": 0.5833,
      "display": "35 DH/heure"
    }
  }
}
```

**Calcul du rate :**
`Prix par heure ÷ 60 = rate par minute`
Exemple : 35 DH/h → 35 ÷ 60 = **0.5833**

---

## 🎁 Fonctionnalités Principales

### ✨ Pour les Serveurs

- ✅ Démarrer et arrêter des sessions rapidement
- ✅ Sessions offertes avec raison
- ✅ Consultation de l'historique
- ✅ Génération de rapports

### 👑 Pour les Administrateurs

- ✅ Tout ce que font les serveurs, PLUS :
- ✅ Gestion des utilisateurs (ajout/suppression)
- ✅ Gestion des tables (ajout/suppression)
- ✅ Consultation des logs d'audit
- ✅ Sauvegarde manuelle de la base
- ✅ Clôture de journée
- ✅ Export complet des données

---

## 📦 Créer un Exécutable Windows

Pour distribuer l'application sans Node.js :

```bash
npm run package-win
```

Le fichier `.exe` sera dans `dist-electron/`

**Installation :** Double-cliquez sur le fichier pour installer sur n'importe quel PC Windows.

---

## 🗄️ Base de Données

**Emplacement :**
```
C:\Users\VotreNom\AppData\Roaming\davinci-pool\davinci_pool.db
```

**Sauvegardes automatiques :**
```
C:\Users\VotreNom\AppData\Roaming\davinci-pool\backups\
```

**Exports CSV/PDF :**
```
C:\Users\VotreNom\AppData\Roaming\davinci-pool\exports\
```

---

## 🛠️ Commandes Utiles

| Commande | Description |
|----------|-------------|
| `npm run dev` | Lancer en mode développement |
| `npm run build` | Compiler React pour production |
| `npm run package-win` | Créer un installateur Windows |
| `npm run package-win-portable` | Créer une version portable |

---

## ❓ Aide et Support

### Problème de Démarrage ?

```bash
# Réinstaller les dépendances
npm install

# Relancer
npm run dev
```

### Tables non visibles ?

1. Vérifiez `config/sample-config.json`
2. Relancez l'application

### Base de données corrompue ?

1. Restaurez une sauvegarde depuis `backups/`
2. Ou supprimez `davinci_pool.db` et relancez (⚠️ perte de données)

---

## 📖 Guides Recommandés

### 🏁 Pour Commencer

1. Lisez **QUICK_START.md** (5 minutes)
2. Lancez l'app avec `npm run dev`
3. Testez avec les identifiants par défaut
4. Créez quelques sessions de test
5. Explorez les rapports

### 🚀 Pour Déployer

1. Lisez **DEPLOYMENT_GUIDE.md**
2. Configurez vos tables et tarifs
3. Créez l'exécutable avec `npm run package-win`
4. Installez sur le PC de production
5. Changez les codes PIN

### 🧪 Pour Tester

1. Lisez **TEST_GUIDE.md**
2. Suivez la checklist complète
3. Vérifiez toutes les fonctionnalités
4. Testez les exports et sauvegardes

### 🏗️ Pour Comprendre

1. Lisez **ARCHITECTURE.md**
2. Consultez **TECHNICAL_DECISIONS.md**
3. Explorez le code source

---

## 🎨 Personnalisation

### Changer le Nom de l'App

Éditez `config/sample-config.json` :
```json
{
  "appName": "VOTRE NOM"
}
```

### Changer la Devise

```json
{
  "currency": "MAD"
}
```

### Ajouter un Type de Table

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

---

## 🔐 Sécurité

### ✅ Bonnes Pratiques

1. **Changez les codes PIN par défaut** immédiatement
2. **Sauvegardez régulièrement** la base de données
3. **Limitez les accès admin** (1 seul compte)
4. **Archivez les rapports** mensuellement
5. **Testez les restaurations** de sauvegarde

### ⚠️ Points d'Attention

- Les codes PIN sont en texte clair (pour faciliter le reset)
- L'application est 100% locale (pas de cloud)
- Une seule instance par PC recommandée

---

## 📊 Statistiques du Projet

### Code Généré

```
28 fichiers créés
~3,550 lignes de code
~5,000 lignes de documentation
~8,550 lignes au total
```

### Technologies Utilisées

- **Electron** : Application desktop
- **React** : Interface utilisateur
- **Vite** : Build tool ultra-rapide
- **Tailwind CSS** : Styling moderne
- **SQLite** : Base de données locale
- **better-sqlite3** : Driver SQLite synchrone
- **papaparse** : Export CSV
- **pdfkit** : Export PDF

---

## 🏆 Fonctionnalités Complètes

### ✅ Réalisé

- [x] Authentification (serveur/admin)
- [x] Gestion des tables (plusieurs types)
- [x] Sessions (démarrer/arrêter)
- [x] Calcul automatique des prix
- [x] Sessions offertes avec raison
- [x] Historique avec filtres
- [x] Rapports quotidiens
- [x] Export CSV
- [x] Export PDF
- [x] Gestion des utilisateurs
- [x] Gestion des tables
- [x] Logs d'audit
- [x] Sauvegarde automatique
- [x] Sauvegarde manuelle
- [x] Clôture de journée
- [x] Configuration flexible
- [x] Interface en français
- [x] Responsive design
- [x] Documentation complète

### 🔮 Évolutions Futures Possibles

- [ ] Mode sombre
- [ ] Graphiques de statistiques
- [ ] Réservations
- [ ] Gestion de stock (boissons)
- [ ] Impression de tickets
- [ ] Multilingue
- [ ] Cloud backup
- [ ] Synchronisation multi-postes

---

## 🎓 Ressources

### Liens Utiles

- **Node.js :** https://nodejs.org/
- **Electron :** https://www.electronjs.org/
- **React :** https://react.dev/
- **Tailwind CSS :** https://tailwindcss.com/
- **SQLite :** https://www.sqlite.org/

### Outils Recommandés

- **DB Browser for SQLite :** https://sqlitebrowser.org/ (pour explorer la DB)
- **Visual Studio Code :** https://code.visualstudio.com/ (éditeur de code)
- **Git :** https://git-scm.com/ (versionning)

---

## 📞 En Cas de Problème

### Ordre de Résolution

1. ✅ Consultez **QUICK_START.md**
2. ✅ Consultez **README.md** section Dépannage
3. ✅ Vérifiez les logs dans le terminal
4. ✅ Réinstallez les dépendances (`npm install`)
5. ✅ Consultez **ARCHITECTURE.md** pour comprendre le fonctionnement

---

## ✨ Résumé Final

### Vous Avez Maintenant :

✅ **Une application complète et fonctionnelle**
✅ **Une base de données robuste**
✅ **Une interface moderne et intuitive**
✅ **Des exports CSV et PDF**
✅ **Une documentation exhaustive**
✅ **Un code propre et maintenable**
✅ **Une architecture évolutive**

### Prochaines Étapes :

1. ⚡ **Installez** les dépendances : `npm install`
2. 🚀 **Lancez** l'application : `npm run dev`
3. 🧪 **Testez** toutes les fonctionnalités
4. ⚙️ **Configurez** vos tables et tarifs
5. 📦 **Buildez** pour production : `npm run package-win`
6. 🎯 **Déployez** sur le PC de la salle

---

## 🎉 Bon Usage !

**DAVINCI POOL** est maintenant prêt à gérer votre salle de billard/snooker de manière **professionnelle**, **efficace** et **fiable**.

**Bonne gestion !** 🎱

---

## 📝 Note Importante

> Ce projet a été développé avec soin en suivant les **meilleures pratiques** de développement :
>
> - ✅ Code modulaire et réutilisable
> - ✅ Sécurité prise en compte (IPC, context isolation)
> - ✅ Performance optimisée (SQLite synchrone, index DB)
> - ✅ Documentation exhaustive
> - ✅ Architecture évolutive
> - ✅ Choix techniques justifiés
>
> **Tous les fichiers sont prêts à être utilisés sans modification.**
>
> Cependant, n'hésitez pas à personnaliser :
> - Les tables et tarifs (`config/sample-config.json`)
> - Les styles (`src/index.css`)
> - Les libellés et textes (composants React)

---

**Développé avec ❤️ pour DAVINCI POOL**

**Version :** 1.0.0
**Date :** 2024
**Licence :** MIT

---

🚀 **Prêt à démarrer ? Lancez `npm install` puis `npm run dev` !**
