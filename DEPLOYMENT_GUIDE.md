# 📦 Guide de Déploiement - DAVINCI POOL

Ce guide explique comment déployer l'application sur un PC de production (salle de billard).

---

## 🎯 Méthode Recommandée : Exécutable Windows

### Étape 1 : Préparer le Build

Sur votre machine de développement :

```bash
# Installer les dépendances
npm install

# Créer l'exécutable Windows
npm run package-win
```

**Temps estimé :** 5-10 minutes

### Étape 2 : Localiser l'Installateur

Après la compilation, trouvez le fichier :
```
davinci-pool/dist-electron/DAVINCI POOL Setup 1.0.0.exe
```

### Étape 3 : Déploiement sur le PC de Production

1. **Copiez** le fichier `.exe` sur le PC de la salle (clé USB, réseau, etc.)
2. **Double-cliquez** sur le fichier pour lancer l'installation
3. Suivez l'assistant d'installation
4. L'application est installée dans `C:\Program Files\DAVINCI POOL\`

### Étape 4 : Première Configuration

1. **Lancez DAVINCI POOL** depuis le menu Démarrer
2. **Connectez-vous** avec `Admin` / PIN `0000`
3. **Allez dans Administration** > Utilisateurs
4. **Changez le code PIN** de l'admin
5. **Créez des comptes** pour vos serveurs
6. **Configurez les tables** si nécessaire

---

## 🔄 Méthode Alternative : Mode Portable

Si vous préférez ne pas installer l'application :

```bash
npm run package-win-portable
```

Le fichier portable sera dans `dist-electron/`.

**Avantages :**
- Pas d'installation requise
- Démarrage direct
- Portable sur clé USB

**Inconvénients :**
- Pas de raccourci automatique
- Doit être lancé manuellement

---

## ⚙️ Configuration Post-Installation

### 1. Modifier la Configuration

**Emplacement du fichier de config (version installée) :**
```
C:\Users\[Utilisateur]\AppData\Roaming\davinci-pool\config\
```

**Pour modifier :**
1. Naviguez vers le dossier ci-dessus
2. Ouvrez `sample-config.json` avec Notepad
3. Modifiez les paramètres (tables, tarifs, etc.)
4. Enregistrez et relancez l'application

### 2. Tables Personnalisées

Ajoutez vos tables dans `config/sample-config.json` :

```json
{
  "tables": [
    {
      "id": 1,
      "name": "Snooker Grand 1",
      "type": "snooker_grand"
    },
    {
      "id": 2,
      "name": "Snooker Grand 2",
      "type": "snooker_grand"
    },
    {
      "id": 3,
      "name": "Snooker Mini 1",
      "type": "snooker_mini"
    },
    {
      "id": 4,
      "name": "Snooker Mini 2",
      "type": "snooker_mini"
    }
  ]
}
```

### 3. Tarifs Personnalisés

```json
{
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
  }
}
```

**Calcul du rate :**
- Prix horaire : 35 DH
- Rate par minute : 35 ÷ 60 = 0.5833

---

## 🗄️ Gestion de la Base de Données

### Emplacement

La base de données est automatiquement créée au premier lancement :

```
C:\Users\[Utilisateur]\AppData\Roaming\davinci-pool\davinci_pool.db
```

### Sauvegardes

**Automatiques :**
- Intervalle : 30 minutes (configurable)
- Emplacement : `C:\Users\[Utilisateur]\AppData\Roaming\davinci-pool\backups\`

**Manuelles :**
1. Dans l'application, allez dans **Administration** > **Système**
2. Cliquez sur **Créer une sauvegarde**
3. Le fichier est sauvegardé dans le dossier `backups/`

### Restauration

1. **Fermez** l'application
2. Allez dans `AppData\Roaming\davinci-pool\`
3. **Renommez** `davinci_pool.db` en `davinci_pool_old.db`
4. **Copiez** votre fichier de sauvegarde
5. **Renommez-le** en `davinci_pool.db`
6. **Relancez** l'application

---

## 🔐 Sécurité et Bonnes Pratiques

### 1. Changez les Codes PIN par Défaut

⚠️ **Très important** : Les codes par défaut sont connus !

1. Connectez-vous en Admin
2. Allez dans **Administration** > **Utilisateurs**
3. Créez un nouveau compte admin avec un PIN sécurisé
4. Déconnectez-vous et connectez-vous avec le nouveau compte
5. Supprimez l'ancien compte admin

### 2. Sauvegardez Régulièrement

- Utilisez la sauvegarde automatique (activée par défaut)
- Créez une sauvegarde manuelle en fin de mois
- Copiez les sauvegardes sur un disque externe ou cloud

### 3. Limitez les Accès Admin

- Créez un seul compte admin (propriétaire)
- Les serveurs n'ont pas besoin de droits admin
- Changez le PIN régulièrement

---

## 📊 Export et Archivage

### Exports Disponibles

1. **Historique CSV** : Sessions détaillées
2. **Rapport CSV** : Statistiques complètes
3. **Rapport PDF** : Document formaté

### Emplacement des Exports

```
C:\Users\[Utilisateur]\AppData\Roaming\davinci-pool\exports\
```

### Archivage Mensuel (Recommandé)

À la fin de chaque mois :

1. Exportez le rapport du mois en CSV
2. Créez une sauvegarde de la base de données
3. Stockez les fichiers dans un dossier daté (ex: `Archives_2024-01/`)
4. Copiez sur un disque externe

---

## 🚀 Démarrage Automatique (Optionnel)

Pour que l'application démarre automatiquement avec Windows :

1. Créez un raccourci de `DAVINCI POOL.exe`
2. Copiez le raccourci dans :
   ```
   C:\Users\[Utilisateur]\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Startup\
   ```
3. L'application se lancera au démarrage de Windows

**Alternative :** Créez un fichier `.bat` :

```batch
@echo off
start "" "C:\Program Files\DAVINCI POOL\DAVINCI POOL.exe"
```

Placez-le dans le dossier de démarrage.

---

## 🛠️ Maintenance

### Mise à Jour de l'Application

1. **Exportez** toutes les données importantes
2. **Sauvegardez** la base de données
3. **Désinstallez** l'ancienne version
4. **Installez** la nouvelle version
5. **Copiez** l'ancienne base de données si nécessaire

### Vérification de l'Intégrité

**Chaque semaine :**
- Vérifiez les logs d'audit
- Vérifiez les sauvegardes automatiques
- Testez un export CSV

**Chaque mois :**
- Créez une sauvegarde manuelle
- Archivez les rapports
- Vérifiez l'espace disque

---

## ❓ FAQ Déploiement

**Q : Puis-je installer sur plusieurs PC ?**
R : Oui, mais chaque PC aura sa propre base de données locale.

**Q : Comment synchroniser plusieurs PC ?**
R : Actuellement non supporté. L'app est conçue pour un seul poste.

**Q : Où sont stockées les données ?**
R : Dans `AppData\Roaming\davinci-pool\` (dossier utilisateur Windows).

**Q : Puis-je changer l'emplacement de la DB ?**
R : Non, l'emplacement est défini par Electron automatiquement.

**Q : L'application fonctionne-t-elle sans Internet ?**
R : Oui, 100% hors ligne. Aucune connexion requise.

---

## 📞 Support Technique

En cas de problème :

1. Consultez le **README.md**
2. Vérifiez les **logs d'audit** dans l'application
3. Vérifiez les **sauvegardes** disponibles
4. Contactez votre développeur

---

## ✅ Checklist de Déploiement

- [ ] Node.js installé (dev uniquement)
- [ ] Application compilée (`npm run package-win`)
- [ ] Fichier .exe copié sur le PC de production
- [ ] Application installée
- [ ] Premier lancement réussi
- [ ] Code PIN admin changé
- [ ] Comptes serveurs créés
- [ ] Tables configurées dans config.json
- [ ] Tarifs vérifiés
- [ ] Première session de test réussie
- [ ] Export CSV testé
- [ ] Sauvegarde manuelle testée
- [ ] Formation des utilisateurs effectuée

---

**Félicitations ! DAVINCI POOL est prêt à gérer votre salle de billard !** 🎱
