// Script de débogage pour vérifier localStorage
// À exécuter dans la console du navigateur sur la page du menu client

console.log('=== DÉBOGAGE LOCALSTORAGE ===');

// Vérifier localStorage
const menuItemsJson = localStorage.getItem('menuItems');
console.log('localStorage.getItem("menuItems"):', menuItemsJson);

if (menuItemsJson) {
  try {
    const menuItems = JSON.parse(menuItemsJson);
    console.log('Menu items parsés:', menuItems);
    
    // Vérifier le menu "Poulet rôti complet"
    const pouletMenu = menuItems.find(m => m.nom === "Poulet rôti complet");
    console.log('Menu poulet trouvé:', pouletMenu);
    
    if (pouletMenu) {
      console.log('✅ Menu poulet existe dans localStorage');
      console.log('Structure:', pouletMenu);
      console.log('Source:', pouletMenu.source);
      console.log('Type:', pouletMenu.type);
    } else {
      console.log('❌ Menu poulet NON trouvé dans localStorage');
    }
    
    // Vérifier tous les menus avec source !== 'static'
    const dynamicMenus = menuItems.filter(m => m.source !== 'static');
    console.log('Menus dynamiques (source !== "static"):', dynamicMenus);
    
  } catch (error) {
    console.error('Erreur lors du parsing JSON:', error);
  }
} else {
  console.log('❌ Aucun menu dans localStorage');
}

// Vérifier la variable allMenuItems dans le composant React
console.log('=== VÉRIFICATION COMPOSANT ===');
console.log('Pour vérifier allMenuItems, regardez dans la console du composant React'); 