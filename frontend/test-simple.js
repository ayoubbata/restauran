// Script simple pour tester la synchronisation
console.log('🧪 Test simple de synchronisation...');

// 1. Vérifier les données actuelles
const data = localStorage.getItem('menuModifications');
console.log('📋 Données actuelles:', data ? JSON.parse(data) : 'Aucune donnée');

// 2. Créer un menu de test simple
const testMenu = {
  id: Date.now(),
  nom: 'Test Simple Tacos',
  description: 'Tacos de test simple',
  type: 'Tacos', // Type fixe, pas "__NEW__"
  image: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k=',
  categories: [
    { nom: 'L', prix: 25 }
  ],
  supplements: [
    { nom: 'Fromage en plus', prix: 5, image: '/images/fromage.jpg' }
  ],
  disponible: true,
  source: 'static'
};

// 3. Sauvegarder
const modifications = data ? JSON.parse(data) : {};
modifications[testMenu.id] = testMenu;
localStorage.setItem('menuModifications', JSON.stringify(modifications));

console.log('✅ Menu de test ajouté:', testMenu);
console.log('💾 Total des menus:', Object.keys(modifications).length);

// 4. Fonction pour forcer le rechargement
window.forceReload = function() {
  console.log('🔄 Forçage du rechargement...');
  window.location.reload();
};

// 5. Fonction pour voir les données
window.showData = function() {
  const d = localStorage.getItem('menuModifications');
  console.log('📋 Données complètes:', d ? JSON.parse(d) : 'Aucune donnée');
};

console.log('🎯 Instructions:');
console.log('1. Allez dans la page "Menu"');
console.log('2. Vérifiez si "Test Simple Tacos" apparaît');
console.log('3. Utilisez forceReload() pour recharger');
console.log('4. Utilisez showData() pour voir les données'); 