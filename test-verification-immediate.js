// VÉRIFICATION IMMÉDIATE
console.log('🔍 VÉRIFICATION IMMÉDIATE');

// 1. Vérifier l'API
fetch('http://localhost:8082/api/menu')
  .then(r => r.json())
  .then(data => {
    console.log('📊 API retourne:', data.length, 'catégories');
    
    // Chercher la catégorie Boissons
    const boissons = data.find(cat => cat.nom === 'Boissons');
    if (boissons) {
      console.log('🥤 Catégorie Boissons trouvée:', boissons.menuItems.length, 'plats');
      boissons.menuItems.forEach(item => {
        console.log(`   - ${item.nom} (${item.prix}€)`);
      });
    } else {
      console.log('❌ Catégorie Boissons non trouvée');
    }
    
    // Afficher toutes les catégories
    data.forEach(cat => {
      console.log(`📂 ${cat.nom}: ${cat.menuItems?.length || 0} plats`);
    });
  })
  .catch(e => console.error('❌ Erreur API:', e));

// 2. Instructions
console.log('\n📋 INSTRUCTIONS:');
console.log('1. Ouvrez http://localhost:3001');
console.log('2. Connectez-vous: admin@restaurant.com / password');
console.log('3. Allez dans "Gestion des menus"');
console.log('4. Ajoutez un plat (ex: "Jus de Pomme")');
console.log('5. Allez dans "Menu 🍽️"');
console.log('6. Vérifiez si le plat apparaît dans "Boissons"');
