// Test d'ajout d'un plat via l'API
console.log('🧪 TEST D\'AJOUT D\'UN PLAT VIA L\'API');

// 1. Ajouter un nouveau plat via l'API
const nouveauPlat = {
  nom: "Pizza Test API",
  description: "Pizza de test ajoutée via API",
  prix: 25.0,
  imageUrl: "/images/pizza-margherita.jpg",
  type: "Pizza",
  disponible: true,
  category: { id: 2 } // Catégorie Pizzas
};

console.log('➕ Ajout du plat:', nouveauPlat.nom);

fetch('http://localhost:8082/api/menu/items', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' // Token admin
  },
  body: JSON.stringify(nouveauPlat)
})
.then(response => {
  if (response.ok) {
    return response.json();
  } else {
    throw new Error(`Erreur ${response.status}: ${response.statusText}`);
  }
})
.then(data => {
  console.log('✅ Plat ajouté avec succès:', data);
  
  // 2. Vérifier que le plat apparaît dans le menu
  return fetch('http://localhost:8082/api/menu');
})
.then(response => response.json())
.then(menu => {
  console.log('📋 Menu complet récupéré');
  
  // Chercher le nouveau plat dans les catégories
  let platTrouve = false;
  menu.forEach(category => {
    if (category.menuItems) {
      const plat = category.menuItems.find(item => item.nom === "Pizza Test API");
      if (plat) {
        console.log('🎯 PLAT TROUVÉ dans la catégorie:', category.nom);
        console.log('   - Nom:', plat.nom);
        console.log('   - Type:', plat.type);
        console.log('   - Prix:', plat.prix);
        platTrouve = true;
      }
    }
  });
  
  if (platTrouve) {
    console.log('✅ SUCCÈS ! Le plat apparaît dans le menu');
    console.log('🎉 Le problème est résolu !');
  } else {
    console.log('❌ Le plat n\'apparaît pas dans le menu');
  }
})
.catch(error => {
  console.error('❌ Erreur:', error);
  console.log('💡 Le problème peut être lié à l\'authentification');
  console.log('   Essayez de vous connecter en tant qu\'admin d\'abord');
});

console.log('\n📋 INSTRUCTIONS MANUELLES :');
console.log('1. Ouvrez http://localhost:3001 (ou le port affiché)');
console.log('2. Connectez-vous en tant qu\'admin (admin@restaurant.com / password)');
console.log('3. Allez dans "Gestion des menus"');
console.log('4. Ajoutez un nouveau plat');
console.log('5. Allez dans "Menu 🍽️" (sidebar)');
console.log('6. Vérifiez que le plat apparaît dans la liste');
