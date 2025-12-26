// Script de test pour vérifier la synchronisation des menus
console.log('🧪 Test de synchronisation des menus...');

// 1. Vérifier les données dans localStorage
const savedModifications = localStorage.getItem('menuModifications');
console.log('📋 Données dans localStorage:', savedModifications ? JSON.parse(savedModifications) : 'Aucune donnée');

// 2. Simuler l'ajout d'un nouveau menu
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

// 3. Sauvegarder le menu de test
const modifications = savedModifications ? JSON.parse(savedModifications) : {};
modifications[testMenu.id] = testMenu;
localStorage.setItem('menuModifications', JSON.stringify(modifications));

console.log('✅ Menu de test ajouté:', testMenu);
console.log('💾 Nouvelles données dans localStorage:', JSON.parse(localStorage.getItem('menuModifications')));

// 4. Instructions pour tester
console.log('🎯 Maintenant :');
console.log('1. Allez dans la page "Menu"');
console.log('2. Vérifiez si "Test Tacos Poulet" apparaît dans la section Tacos');
console.log('3. Vérifiez la console pour les logs de synchronisation');

// 5. Fonction pour nettoyer les données de test
window.clearTestData = function() {
  localStorage.removeItem('menuModifications');
  console.log('🧹 Données de test supprimées');
  location.reload();
}; 