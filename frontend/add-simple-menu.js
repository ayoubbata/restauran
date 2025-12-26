// Script simple à exécuter dans la console du navigateur
// Copier et coller ce code dans la console (F12 > Console)

const simpleMenu = {
    id: Date.now(),
    nom: "Poulet rôti complet",
    description: "poulet, frites, riz, sauces",
    prix: { unique: 150 },
    image: "/images/restaurant.jpg", // Utiliser une image existante
    source: "dynamic"
};

// Récupérer les menus existants
let existingMenus = JSON.parse(localStorage.getItem('menuItems') || '[]');

// Ajouter le nouveau menu
existingMenus.push(simpleMenu);

// Sauvegarder dans localStorage
localStorage.setItem('menuItems', JSON.stringify(existingMenus));

console.log('Menu simple ajouté !');
console.log('localStorage:', existingMenus);

// Recharger la page pour voir le nouveau menu
alert('Menu ajouté ! Rechargez la page pour le voir.'); 