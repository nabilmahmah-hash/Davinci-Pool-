# 🧪 Guide de Test - DAVINCI POOL

Guide pour tester toutes les fonctionnalités de l'application avant déploiement.

---

## ✅ Checklist de Tests

### 🔐 Authentification

- [ ] **Test 1.1** : Connexion avec Admin (PIN 0000)
  - Résultat attendu : Connexion réussie, accès complet

- [ ] **Test 1.2** : Connexion avec Serveur 1 (PIN 1234)
  - Résultat attendu : Connexion réussie, pas d'accès admin

- [ ] **Test 1.3** : Connexion avec mauvais PIN
  - Résultat attendu : Message d'erreur "Code PIN incorrect"

- [ ] **Test 1.4** : Déconnexion
  - Résultat attendu : Retour à l'écran de login

---

### 🎱 Gestion des Tables

- [ ] **Test 2.1** : Affichage des tables configurées
  - Résultat attendu : Toutes les tables du config.json affichées

- [ ] **Test 2.2** : Table avec statut "Disponible"
  - Résultat attendu : Badge vert, bouton "Démarrer une session"

- [ ] **Test 2.3** : Table avec statut "En cours"
  - Résultat attendu : Badge orange, animation pulse, bouton "Arrêter la session"

---

### ▶️ Démarrer une Session

- [ ] **Test 3.1** : Démarrer sans joueur
  - Étapes :
    1. Cliquer sur "Démarrer une session"
    2. Ne rien remplir
    3. Cliquer "Démarrer"
  - Résultat attendu : Session créée, table passe en "En cours"

- [ ] **Test 3.2** : Démarrer avec joueurs
  - Étapes :
    1. Cliquer sur "Démarrer une session"
    2. Remplir Joueur 1 : "Ahmed"
    3. Remplir Joueur 2 : "Hassan"
    4. Sélectionner serveur
    5. Cliquer "Démarrer"
  - Résultat attendu : Session créée avec les noms affichés

- [ ] **Test 3.3** : Impossible de démarrer 2 fois
  - Étapes :
    1. Démarrer une session
    2. Vérifier que le bouton est "Arrêter la session"
  - Résultat attendu : Pas de bouton "Démarrer" tant que la session est active

---

### ⏹️ Arrêter une Session

- [ ] **Test 4.1** : Arrêt simple
  - Étapes :
    1. Démarrer une session
    2. Attendre 2-3 minutes
    3. Cliquer "Arrêter la session"
    4. Vérifier durée et prix
    5. Cliquer "Arrêter"
  - Résultat attendu :
    - Durée ≈ 2-3 min
    - Prix calculé automatiquement
    - Table redevient "Disponible"

- [ ] **Test 4.2** : Session offerte
  - Étapes :
    1. Démarrer une session
    2. Cliquer "Arrêter la session"
    3. Cocher "Session offerte"
    4. Ajouter raison : "Client fidèle"
    5. Cliquer "Arrêter"
  - Résultat attendu :
    - Prix = 0 DH
    - Raison enregistrée

- [ ] **Test 4.3** : Calcul du prix correct
  - Étapes :
    1. Démarrer une session sur Snooker Grand
    2. Attendre exactement 60 minutes
    3. Arrêter
  - Résultat attendu :
    - Durée = 60 min
    - Prix = 35 DH (selon config)

---

### 📊 Historique

- [ ] **Test 5.1** : Affichage des sessions du jour
  - Résultat attendu : Toutes les sessions créées aujourd'hui

- [ ] **Test 5.2** : Filtrer par date
  - Étapes :
    1. Changer la date
    2. Vérifier les sessions affichées
  - Résultat attendu : Seules les sessions de cette date

- [ ] **Test 5.3** : Filtrer par serveur
  - Résultat attendu : Seules les sessions du serveur sélectionné

- [ ] **Test 5.4** : Statistiques récapitulatives
  - Résultat attendu :
    - Sessions totales : correct
    - Chiffre d'affaires : somme des prix (hors offerts)
    - Temps total : somme des durées
    - Sessions offertes : nombre correct

- [ ] **Test 5.5** : Export CSV
  - Étapes :
    1. Cliquer "Exporter CSV"
    2. Vérifier le message de succès
    3. Ouvrir le fichier exporté
  - Résultat attendu : Fichier CSV valide avec toutes les colonnes

---

### 📈 Rapport de Fin de Journée

- [ ] **Test 6.1** : Statistiques globales
  - Résultat attendu :
    - Sessions totales : correct
    - Chiffre d'affaires : correct
    - Temps total : correct
    - Sessions offertes : correct

- [ ] **Test 6.2** : Revenus par serveur
  - Résultat attendu :
    - Liste tous les serveurs ayant fait des sessions
    - Revenus corrects par serveur

- [ ] **Test 6.3** : Statistiques par table
  - Résultat attendu :
    - Liste toutes les tables ayant eu des sessions
    - Statistiques correctes (sessions, durée, revenus)

- [ ] **Test 6.4** : Export CSV rapport
  - Résultat attendu : Fichier CSV complet avec 3 sections

- [ ] **Test 6.5** : Export PDF rapport
  - Résultat attendu : Fichier PDF formaté avec toutes les stats

- [ ] **Test 6.6** : Clôturer la journée (Admin uniquement)
  - Étapes :
    1. Se connecter en Admin
    2. Aller dans Rapport
    3. Cliquer "Clôturer la journée"
    4. Confirmer
  - Résultat attendu :
    - Message de succès
    - Rapport archivé dans la base

---

### 👥 Administration - Utilisateurs

- [ ] **Test 7.1** : Créer un serveur
  - Étapes :
    1. Se connecter en Admin
    2. Aller dans Administration > Utilisateurs
    3. Remplir : Nom "Serveur 2", Role "Serveur", PIN "5678"
    4. Cliquer "Créer l'utilisateur"
  - Résultat attendu : Utilisateur créé, visible dans la liste

- [ ] **Test 7.2** : Se connecter avec le nouveau serveur
  - Résultat attendu : Connexion réussie

- [ ] **Test 7.3** : Créer un admin
  - Étapes : Similaires, avec Role "Administrateur"
  - Résultat attendu : Admin créé avec tous les droits

- [ ] **Test 7.4** : Supprimer un utilisateur
  - Résultat attendu : Utilisateur supprimé (soft delete)

- [ ] **Test 7.5** : Impossible de se supprimer soi-même
  - Résultat attendu : Bouton "Supprimer" désactivé pour son propre compte

---

### 🎱 Administration - Tables

- [ ] **Test 8.1** : Créer une table
  - Étapes :
    1. Administration > Tables
    2. Nom "Test Table", Type "Snooker Grand"
    3. Cliquer "Créer la table"
  - Résultat attendu : Table créée, visible dans Dashboard

- [ ] **Test 8.2** : Supprimer une table
  - Résultat attendu : Table supprimée

- [ ] **Test 8.3** : Impossible de supprimer une table en cours
  - Étapes :
    1. Démarrer une session sur une table
    2. Essayer de la supprimer
  - Résultat attendu : Erreur (optionnel selon implémentation)

---

### 📝 Administration - Audit

- [ ] **Test 9.1** : Logs de connexion
  - Résultat attendu : Logs "LOGIN" pour chaque connexion

- [ ] **Test 9.2** : Logs de création de session
  - Résultat attendu : Logs "START_SESSION" et "END_SESSION"

- [ ] **Test 9.3** : Logs de création d'utilisateur
  - Résultat attendu : Logs "CREATE_USER"

- [ ] **Test 9.4** : Filtrer les logs
  - Résultat attendu : Filtres fonctionnels (date, utilisateur)

---

### 🔧 Administration - Système

- [ ] **Test 10.1** : Sauvegarde manuelle
  - Étapes :
    1. Administration > Système
    2. Cliquer "Créer une sauvegarde"
  - Résultat attendu :
    - Message de succès avec chemin
    - Fichier .db créé dans backups/

- [ ] **Test 10.2** : Affichage de la configuration
  - Résultat attendu : JSON de la config affiché

---

### 💾 Base de Données

- [ ] **Test 11.1** : Vérifier l'emplacement de la DB
  - Chemin : `C:\Users\[User]\AppData\Roaming\davinci-pool\davinci_pool.db`
  - Résultat attendu : Fichier existe

- [ ] **Test 11.2** : Ouvrir la DB avec DB Browser
  - Résultat attendu : Tables visibles et données correctes

- [ ] **Test 11.3** : Sauvegarde automatique
  - Étapes :
    1. Laisser l'app ouverte 30+ minutes
    2. Vérifier le dossier backups/
  - Résultat attendu : Fichier de sauvegarde créé automatiquement

---

### 📤 Export

- [ ] **Test 12.1** : Emplacement des exports
  - Chemin : `C:\Users\[User]\AppData\Roaming\davinci-pool\exports\`
  - Résultat attendu : Dossier créé, fichiers exportés présents

- [ ] **Test 12.2** : Format CSV valide
  - Résultat attendu : Ouvrable avec Excel/LibreOffice

- [ ] **Test 12.3** : Format PDF valide
  - Résultat attendu : Ouvrable avec un lecteur PDF

---

### 🔄 Rafraîchissement et Synchronisation

- [ ] **Test 13.1** : Rafraîchir manuellement
  - Étapes :
    1. Démarrer une session
    2. Cliquer "Rafraîchir"
  - Résultat attendu : Données mises à jour

- [ ] **Test 13.2** : Retour depuis l'historique
  - Étapes :
    1. Aller dans Historique
    2. Revenir sur Tables
  - Résultat attendu : Données à jour

---

### 🎨 Interface Utilisateur

- [ ] **Test 14.1** : Responsive design
  - Résultat attendu : Interface utilisable sur différentes résolutions

- [ ] **Test 14.2** : Animations
  - Résultat attendu : Table en cours pulse/anime

- [ ] **Test 14.3** : Messages d'erreur
  - Résultat attendu : Messages clairs et en français

- [ ] **Test 14.4** : Navigation
  - Résultat attendu : Tous les onglets accessibles et fonctionnels

---

### 🚀 Performance

- [ ] **Test 15.1** : Temps de démarrage
  - Résultat attendu : < 5 secondes

- [ ] **Test 15.2** : Réactivité
  - Résultat attendu : Clics réactifs, pas de freeze

- [ ] **Test 15.3** : Gestion de nombreuses sessions
  - Étapes :
    1. Créer 50+ sessions
    2. Naviguer dans l'app
  - Résultat attendu : Pas de ralentissement notable

---

### 🐛 Gestion des Erreurs

- [ ] **Test 16.1** : PIN vide
  - Résultat attendu : Message d'erreur

- [ ] **Test 16.2** : Champs requis vides
  - Résultat attendu : Validation HTML5 ou message d'erreur

- [ ] **Test 16.3** : Arrêt sans avoir démarré
  - Résultat attendu : Impossible (bouton non disponible)

- [ ] **Test 16.4** : Suppression de l'admin principal
  - Résultat attendu : Impossible

---

## 🔍 Tests Avancés

### Test de Robustesse

- [ ] **Test A1** : Fermeture brutale
  - Étapes :
    1. Démarrer une session
    2. Fermer l'app sans arrêter
    3. Relancer
  - Résultat attendu : Session toujours active (en cours)

- [ ] **Test A2** : Restauration de sauvegarde
  - Étapes :
    1. Créer des données
    2. Faire une sauvegarde
    3. Supprimer la DB principale
    4. Restaurer la sauvegarde
    5. Relancer
  - Résultat attendu : Données restaurées

### Test de Calcul

- [ ] **Test C1** : Vérifier le calcul minute par minute
  - Tarif : 0.5833 DH/min (35 DH/h)
  - 1 min → 0.58 DH
  - 10 min → 5.83 DH
  - 60 min → 35 DH
  - 120 min → 70 DH

- [ ] **Test C2** : Arrondi des prix
  - Résultat attendu : 2 décimales maximum

---

## 📋 Rapport de Test

### Template

```
DATE: [Date du test]
TESTEUR: [Nom]
VERSION: 1.0.0

=== RÉSULTATS ===

Tests réussis: XX/XX
Tests échoués: X/XX

=== BUGS TROUVÉS ===

1. [Description du bug]
   - Sévérité: Critique/Majeur/Mineur
   - Étapes de reproduction: ...
   - Résultat attendu: ...
   - Résultat obtenu: ...

=== RECOMMANDATIONS ===

- [Recommandation 1]
- [Recommandation 2]

=== CONCLUSION ===

☐ Prêt pour déploiement
☐ Corrections nécessaires
☐ Tests supplémentaires requis
```

---

## ✅ Validation Finale

Avant le déploiement en production :

- [ ] Tous les tests passent
- [ ] Aucun bug critique
- [ ] Documentation complète
- [ ] Configuration adaptée (tables, tarifs)
- [ ] Codes PIN changés
- [ ] Sauvegarde testée
- [ ] Export testé
- [ ] Formation utilisateurs effectuée

---

**Si tous les tests sont verts, l'application est prête pour la production !** ✅
