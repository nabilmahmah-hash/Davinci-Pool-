# 🚀 Guide de Démarrage Rapide - DAVINCI POOL

## Installation Express (5 minutes)

### 1. Prérequis
- **Node.js 18+** : [Télécharger ici](https://nodejs.org/)

### 2. Installation

Ouvrez un terminal dans le dossier `davinci-pool` et exécutez :

```bash
npm install
```

### 3. Lancement

```bash
npm run dev
```

### 4. Première Connexion

**Identifiants par défaut :**
- Admin : `Admin` / PIN : `0000`
- Serveur : `Serveur 1` / PIN : `1234`

---

## ⚡ Commandes Essentielles

| Commande | Action |
|----------|--------|
| `npm run dev` | Lancer en développement |
| `npm run package-win` | Créer un .exe installable |
| `npm run package-win-portable` | Créer une version portable |

---

## 📝 Configuration Rapide

### Modifier les tables

Éditez `config/sample-config.json` :

```json
{
  "tables": [
    {
      "id": 1,
      "name": "Snooker Grand 1",
      "type": "snooker_grand"
    }
  ]
}
```

### Modifier les tarifs

```json
{
  "pricing": {
    "snooker_grand": {
      "rate": 0.5833,
      "display": "35 DH/heure"
    }
  }
}
```

**Calcul du rate :** `Prix par heure ÷ 60 = rate par minute`

Exemple : 35 DH/heure → 35 ÷ 60 = 0.5833

---

## 🎯 Workflow Quotidien

1. **Démarrer l'app** : `npm run dev`
2. **Se connecter** avec votre compte
3. **Démarrer une session** sur une table disponible
4. **Arrêter la session** quand terminé
5. **Consulter le rapport** en fin de journée
6. **Clôturer** (Admin uniquement)

---

## 💡 Astuces

- **Raccourci clavier** : Créez un fichier `.bat` avec :
  ```batch
  cd C:\chemin\vers\davinci-pool
  npm run dev
  ```

- **Sauvegarde auto** : Activée par défaut toutes les 30 min

- **Exports** : Disponibles dans `C:\Users\VotreNom\AppData\Roaming\davinci-pool\exports\`

---

## ❓ Problèmes Courants

**L'app ne démarre pas ?**
```bash
npm install
npm run dev
```

**Tables non visibles ?**
- Vérifiez `config/sample-config.json`
- Relancez l'application

**Erreur de base de données ?**
- Supprimez `davinci_pool.db` dans `AppData\Roaming\davinci-pool\`
- Relancez l'app

---

## 📞 Besoin d'aide ?

Consultez le **README.md** complet pour plus de détails !

---

**DAVINCI POOL - Gestion simplifiée de votre salle de billard** 🎱
