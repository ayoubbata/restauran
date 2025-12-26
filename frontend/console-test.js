// Script à copier-coller dans la console de l'application React
console.log('🧪 Test de synchronisation des menus...');

// 1. Vérifier les données actuelles
const currentData = localStorage.getItem('menuModifications');
console.log('📋 Données actuelles:', currentData ? JSON.parse(currentData) : 'Aucune donnée');

// 2. Ajouter un menu de test
const testMenu = {
  id: Date.now(),
  nom: 'Test Tacos Poulet',
  description: 'Tacos de test pour vérifier la synchronisation',
  type: 'Tacos',
  image: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k=',
  categories: [
    { nom: 'L', prix: 30 },
    { nom: 'XL', prix: 45 }
  ],
  supplements: [
    { nom: 'Fromage en plus', prix: 5, image: '/images/fromage.jpg' },
    { nom: 'Frites en plus', prix: 9, image: '/images/frites.jpg' }
  ],
  disponible: true,
  source: 'static'
};

// 3. Sauvegarder
const modifications = currentData ? JSON.parse(currentData) : {};
modifications[testMenu.id] = testMenu;
localStorage.setItem('menuModifications', JSON.stringify(modifications));

console.log('✅ Menu de test ajouté:', testMenu);
console.log('💾 Nouvelles données:', JSON.parse(localStorage.getItem('menuModifications')));

// 4. Instructions
console.log('🎯 Maintenant :');
console.log('1. Rechargez la page "Menu"');
console.log('2. Vérifiez si "Test Tacos Poulet" apparaît dans la section Tacos');
console.log('3. Regardez les logs de synchronisation dans la console');

// 5. Fonction pour nettoyer
window.clearTestData = function() {
  localStorage.removeItem('menuModifications');
  console.log('🧹 Données de test supprimées');
  location.reload();
};

console.log('💡 Utilisez clearTestData() pour nettoyer les données de test'); 