# 🐝 Tâches Partagées - Maya & Rayanha

Application collaborative pour gérer vos tâches à deux avec persistance des données améliorée.

## ✨ Nouvelles Fonctionnalités (v2.0)

### 🔒 **Persistance Totale des Données**
- ✅ **Sauvegarde automatique** : Toutes vos tâches sont automatiquement sauvegardées
- ✅ **Résistance aux rafraîchissements** : Aucune perte de données lors des rechargements
- ✅ **Stockage local + serveur** : Double protection de vos données
- ✅ **Synchronisation intelligente** : Les données se synchronisent automatiquement entre les utilisateurs

### 🛡️ **Contrôle des Suppressions**
- ✅ **Protection contre la suppression accidentelle** : Seuls les créateurs peuvent supprimer leurs tâches en attente
- ✅ **Permissions granulaires** : Contrôle précis de qui peut faire quoi
- ✅ **Messages de confirmation** : Feedback visuel pour toutes les actions

### 📱 **Mode Hors Ligne**
- ✅ **Fonctionnement offline** : L'application fonctionne même sans connexion
- ✅ **Synchronisation automatique** : Reprise de la synchronisation dès que la connexion est rétablie
- ✅ **Notifications visuelles** : Statut de connexion clairement indiqué

### 🎨 **Interface Améliorée**
- ✅ **Messages de notification** : Confirmations visuelles pour toutes les actions
- ✅ **Indicateurs de statut** : État de la synchronisation en temps réel
- ✅ **Souvenirs enrichis** : Information sur qui a ajouté chaque souvenir

## 🚀 Installation et Lancement

```bash
# Installer les dépendances
npm install

# Lancer l'application en développement
npm run dev

# Ou utiliser un serveur simple
npm start
```

L'application sera disponible sur `http://localhost:3000`

## 📋 Comment ça marche

### Workflow des Tâches
1. **Proposition** : Un utilisateur propose une tâche
2. **Validation** : L'autre utilisateur peut valider ou rejeter
3. **Réalisation** : Une fois validée, n'importe qui peut marquer la tâche comme terminée
4. **Souvenirs** : Ajoutez des photos pour immortaliser vos accomplissements

### Règles de Suppression
- 📝 **Tâches en attente** : Seul le proposeur peut les supprimer/annuler
- ✅ **Tâches terminées** : N'importe qui peut les supprimer de l'historique
- 🚫 **Tâches actives** : Ne peuvent pas être supprimées, seulement marquées comme terminées

### Synchronisation
- 🔄 **Automatique** : Synchronisation toutes les 5 secondes quand connecté
- 💾 **Locale** : Sauvegarde immédiate dans le navigateur
- 🌐 **Serveur** : Synchronisation avec le serveur à chaque action

## 🛠️ Structure Technique

```
Taches/
├── index.html          # Interface principale
├── css/
│   └── styles.css     # Styles de l'application
├── js/
│   └── app.js         # Logique applicative (améliorée)
├── api/
│   ├── tasks.js       # API serveur avec persistance
│   └── upload.js      # Gestion des uploads d'images
├── manifest.json      # Configuration PWA
└── package.json       # Configuration du projet
```

## 🔧 Améliorations Techniques

### Côté Client (app.js)
- ✅ Persistance localStorage avec fallback
- ✅ Gestion du mode hors ligne
- ✅ Messages de notification utilisateur
- ✅ Synchronisation intelligente
- ✅ Gestion d'erreurs robuste

### Côté Serveur (tasks.js)
- ✅ Persistance des données en mémoire globale
- ✅ Contrôles de permissions
- ✅ Gestion d'erreurs avec messages explicites
- ✅ Métadonnées enrichies (timestamps, auteurs)

## 🎯 Résolution des Problèmes Précédents

| Problème | Solution |
|----------|----------|
| Perte de données au rafraîchissement | ✅ Sauvegarde automatique localStorage + serveur |
| Suppression accidentelle | ✅ Permissions basées sur les rôles |
| Pas de feedback utilisateur | ✅ Notifications visuelles pour toutes les actions |
| Problèmes de synchronisation | ✅ Synchronisation intelligente avec détection de changements |
| Pas de mode hors ligne | ✅ Fonctionnement complet offline avec sync automatique |

## 🐞 Debug et Développement

Ouvrez la console du navigateur pour voir les logs détaillés :
- 🚀 Initialisation de l'application
- 💾 Sauvegardes automatiques
- 🔄 Synchronisations
- ⚠️ Erreurs et warnings

## 🤝 Utilisation

1. **Sélectionnez votre nom** dans le menu déroulant
2. **Proposez des tâches** avec le bouton +
3. **Validez les tâches** de votre partenaire
4. **Marquez comme terminé** une fois fait
5. **Ajoutez des souvenirs** pour garder de beaux moments

Vos données sont maintenant **100% sécurisées** contre les pertes ! 🎉