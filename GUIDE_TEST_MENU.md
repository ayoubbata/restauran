# Guide de Test - Intégration des Menus

## Problème à résoudre
Les nouveaux plats ajoutés dans l'espace administrateur n'apparaissent pas dans la page "Menu 🍽️" (MenuPage.tsx).

## Solution implémentée
- Modification du backend pour ajouter un champ `type` aux plats
- Modification du frontend pour sauvegarder les nouveaux plats via l'API backend
- Synchronisation entre AdminMenusPage et MenuPage via la base de données

## Étapes de test

### 1. Réinitialiser la base de données (si nécessaire)
```bash
./reset-database.sh
```

### 2. Démarrer le backend
```bash
cd backend
mvn spring-boot:run
```

### 3. Démarrer le frontend
```bash
cd frontend
npm start
```

### 4. Tester l'ajout d'un plat
1. **Se connecter en tant qu'administrateur**
   - Email: `admin@restaurant.com`
   - Mot de passe: `password`

2. **Aller dans "Gestion des menus"**
   - Cliquer sur "Ajouter un nouveau menu"
   - Remplir le formulaire avec :
     - Nom: "Test Plat"
     - Description: "Plat de test"
     - Type: "Pizza" (ou autre)
     - Image: URL d'une image
     - Catégories: Ajouter une catégorie avec prix
   - Cliquer sur "Ajouter"

3. **Vérifier dans la page "Menu 🍽️"**
   - Aller dans la sidebar
   - Cliquer sur "Menu 🍽️"
   - Vérifier que le nouveau plat apparaît dans la liste

### 5. Script de test automatique
Exécuter dans la console du navigateur (F12 > Console) :
```javascript
// Copier et coller le contenu de test-menu-page-integration.js
```

## Vérifications à faire

### ✅ Backend fonctionne
- L'API `http://localhost:8082/api/menu` retourne des données
- Pas d'erreurs dans les logs du backend

### ✅ Nouveau plat ajouté
- Le plat apparaît dans "Gestion des menus"
- Le plat est sauvegardé dans la base de données (pas localStorage)

### ✅ Synchronisation
- Le plat apparaît dans la page "Menu 🍽️"
- Le plat a le bon type et les bonnes informations

## En cas de problème

### Problème : Base de données avec doublons
**Solution :** Exécuter `./reset-database.sh` et redémarrer le backend

### Problème : Champ `type` manquant
**Solution :** Vérifier que la migration a été appliquée dans `data.sql`

### Problème : API ne répond pas
**Solution :** Vérifier que le backend fonctionne sur le port 8082

### Problème : Frontend ne compile pas
**Solution :** Vérifier les erreurs TypeScript et les corriger

## Résultat attendu
Après avoir ajouté un nouveau plat via l'admin, il doit apparaître automatiquement dans la page "Menu 🍽️" car les deux pages utilisent maintenant la même source de données (API backend).
