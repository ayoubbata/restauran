// Script à exécuter dans la console du navigateur sur la page du menu client
// Copier et coller ce code dans la console (F12 > Console)

const testMenu = {
    id: Date.now(),
    nom: "Poulet rôti complet",
    description: "poulet, frites, riz, sauces",
    type: "Poulet rôti",
    image: "/images/poulet-roti.jpg",
    categories: [
        { name: "Unique", price: 150 }
    ],
    supplements: [
        { name: "extra sauce bechamel", price: 3, image: "/images/sauce-bechamel.jpg" }
    ],
    source: "dynamic"
};

// Récupérer les menus existants
let existingMenus = JSON.parse(localStorage.getItem('menuItems') || '[]');

// Ajouter le nouveau menu
existingMenus.push(testMenu);

// Sauvegarder dans localStorage
localStorage.setItem('menuItems', JSON.stringify(existingMenus));

console.log('Menu ajouté avec succès !');
console.log('Menus dans localStorage:', existingMenus);

// Recharger la page pour voir le nouveau menu
// window.location.reload(); 