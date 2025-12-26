// Debug de la page Menu
console.log('🔍 DEBUG DE LA PAGE MENU');

// 1. Tester l'API directement
console.log('\n1️⃣ Test de l\'API /api/menu');
fetch('http://localhost:8082/api/menu')
  .then(response => response.json())
  .then(data => {
    console.log('✅ API retourne:', data.length, 'catégories');
    data.forEach(cat => {
      console.log(`   📂 ${cat.nom}: ${cat.menuItems?.length || 0} plats`);
      if (cat.menuItems) {
        cat.menuItems.forEach(item => {
          console.log(`      - ${item.nom} (${item.type}) - ${item.prix}€`);
        });
      }
    });
  })
  .catch(error => {
    console.error('❌ Erreur API:', error);
  });

// 2. Simuler l'ajout d'un plat via l'API
console.log('\n2️⃣ Test d\'ajout d\'un plat');
const nouveauPlat = {
  nom: "Pizza Test Debug",
  description: "Pizza de test pour debug",
  prix: 20.0,
  imageUrl: "/images/pizza-margherita.jpg",
  type: "Pizza",
  disponible: true,
  category: { id: 2 } // Catégorie Pizzas
};

// Note: On ne peut pas faire l'ajout sans token d'authentification
console.log('⚠️  Ajout impossible sans authentification');
console.log('   Connectez-vous d\'abord en tant qu\'admin');

// 3. Instructions pour le test manuel
console.log('\n3️⃣ INSTRUCTIONS POUR TEST MANUEL:');
console.log('1. Ouvrez http://localhost:3000');
console.log('2. Connectez-vous: admin@restaurant.com / password');
console.log('3. Allez dans "Gestion des menus"');
console.log('4. Ajoutez un plat dans la catégorie "Pizzas"');
console.log('5. Allez dans "Menu 🍽️" (sidebar)');
console.log('6. Vérifiez si le plat apparaît');
console.log('7. Si non, rechargez la page (F5)');

// 4. Vérifier le localStorage
console.log('\n4️⃣ Vérification localStorage:');
const menuModifications = localStorage.getItem('menuModifications');
if (menuModifications) {
  console.log('📝 Modifications dans localStorage:', JSON.parse(menuModifications));
} else {
  console.log('📝 Aucune modification dans localStorage');
}

// 5. Debug de la page actuelle
console.log('\n5️⃣ Debug de la page actuelle:');
console.log('URL actuelle:', window.location.href);
console.log('Titre de la page:', document.title);

// 6. Vérifier si on est sur la bonne page
if (window.location.pathname === '/menu') {
  console.log('✅ Vous êtes sur la page Menu');
} else {
  console.log('❌ Vous n\'êtes pas sur la page Menu');
  console.log('   Allez sur http://localhost:3000/menu');
}
