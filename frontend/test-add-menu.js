// Script de test pour ajouter le menu "Poulet rôti complet"
// À exécuter dans la console du navigateur sur la page du menu client

console.log('=== TEST D\'AJOUT DE MENU ===');

// Créer le menu de test
const testMenu = {
    id: Date.now(),
    nom: "Poulet rôti complet",
    description: "poulet, frites, riz, sauces",
    prix: { unique: 150 },
    image: "/images/restaurant.jpg",
    source: "dynamic"
};

// Récupérer les menus existants
let existingMenus = JSON.parse(localStorage.getItem('menuItems') || '[]');
console.log('Menus existants:', existingMenus);

// Ajouter le nouveau menu
existingMenus.push(testMenu);

// Sauvegarder dans localStorage
localStorage.setItem('menuItems', JSON.stringify(existingMenus));

console.log('✅ Menu ajouté avec succès !');
console.log('Nouveaux menus dans localStorage:', existingMenus);

// Vérifier que le menu a bien été ajouté
const verification = JSON.parse(localStorage.getItem('menuItems') || '[]');
console.log('✅ Vérification localStorage:', verification);

alert('Menu "Poulet rôti complet" ajouté ! Rechargez la page pour le voir dans le menu principal.'); 