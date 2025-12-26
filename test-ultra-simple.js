// TEST ULTRA-SIMPLE - DIAGNOSTIC IMMÉDIAT
console.log('🚨 DIAGNOSTIC ULTRA-SIMPLE');

// 1. Test API immédiat
console.log('\n1️⃣ Test API:');
fetch('http://localhost:8082/api/menu')
  .then(r => r.json())
  .then(data => {
    console.log('✅ API OK -', data.length, 'catégories');
    data.forEach(cat => {
      console.log(`   ${cat.nom}: ${cat.menuItems?.length || 0} plats`);
    });
  })
  .catch(e => console.error('❌ API KO:', e));

// 2. Test localStorage
console.log('\n2️⃣ Test localStorage:');
const modifs = localStorage.getItem('menuModifications');
console.log('localStorage menuModifications:', modifs ? 'EXISTE' : 'VIDE');

// 3. Test page actuelle
console.log('\n3️⃣ Page actuelle:');
console.log('URL:', window.location.href);
console.log('Pathname:', window.location.pathname);

// 4. Instructions immédiates
console.log('\n4️⃣ INSTRUCTIONS IMMÉDIATES:');
console.log('1. Ouvrez http://localhost:3001');
console.log('2. Connectez-vous: admin@restaurant.com / password');
console.log('3. Allez dans "Gestion des menus"');
console.log('4. Ajoutez un plat');
console.log('5. Allez dans "Menu 🍽️"');
console.log('6. Si ça ne marche pas, copiez-collez ce script dans la console');
