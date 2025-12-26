// Script pour ajouter le menu "Poulet rôti complet" avec la bonne structure
// À exécuter dans la console du navigateur sur la page du menu client

console.log('=== AJOUT DU MENU POULET RÔTI ===');

// Créer le menu avec la structure exacte attendue
const pouletMenu = {
    id: Date.now(),
    nom: "Poulet rôti complet",
    description: "poulet, frites, riz, sauces",
    type: "Poulet rôti", // Ce champ est important pour le filtrage dynamique
    prix: { unique: 150 },
    image: "/images/restaurant.jpg",
    source: "dynamic" // Ce champ est important pour le filtrage
};

console.log('Menu à ajouter:', pouletMenu);

// Récupérer les menus existants
let existingMenus = JSON.parse(localStorage.getItem('menuItems') || '[]');
console.log('Menus existants avant ajout:', existingMenus);

// Vérifier si le menu existe déjà
const existingPoulet = existingMenus.find(m => m.nom === "Poulet rôti complet");
if (existingPoulet) {
    console.log('⚠️ Menu poulet existe déjà, le remplacer...');
    // Remplacer le menu existant
    const index = existingMenus.findIndex(m => m.nom === "Poulet rôti complet");
    existingMenus[index] = pouletMenu;
} else {
    // Ajouter le nouveau menu
    existingMenus.push(pouletMenu);
}

// Sauvegarder dans localStorage
localStorage.setItem('menuItems', JSON.stringify(existingMenus));

console.log('✅ Menu poulet ajouté/modifié avec succès !');
console.log('localStorage après modification:', existingMenus);

// Vérification finale
const verification = JSON.parse(localStorage.getItem('menuItems') || '[]');
const pouletVerifie = verification.find(m => m.nom === "Poulet rôti complet");
console.log('✅ Vérification finale - Menu poulet:', pouletVerifie);

alert('Menu "Poulet rôti complet" ajouté ! Rechargez la page pour le voir dans le menu principal.'); 