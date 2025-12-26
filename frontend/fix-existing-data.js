// Script pour corriger les données existantes dans le localStorage
console.log('🔧 Correction des données existantes...');

// 1. Récupérer les données actuelles
const savedModifications = localStorage.getItem('menuModifications');
if (!savedModifications) {
  console.log('❌ Aucune donnée à corriger');
  return;
}

const modifications = JSON.parse(savedModifications);
console.log('📋 Données actuelles:', modifications);

// 2. Corriger les types "__NEW__"
let corrections = 0;
Object.keys(modifications).forEach(key => {
  const item = modifications[key];
  if (item && item.type === '__NEW__') {
    console.log('🔧 Correction du type pour:', item.nom);
    item.type = 'Autre'; // Type par défaut
    corrections++;
  }
});

// 3. Sauvegarder les corrections
if (corrections > 0) {
  localStorage.setItem('menuModifications', JSON.stringify(modifications));
  console.log(`✅ ${corrections} élément(s) corrigé(s)`);
  console.log('💾 Nouvelles données:', modifications);
} else {
  console.log('✅ Aucune correction nécessaire');
}

// 4. Instructions
console.log('🎯 Maintenant :');
console.log('1. Rechargez la page "Menu"');
console.log('2. Les plats corrigés devraient maintenant apparaître');

// 5. Fonction pour voir les données
window.showMenuData = function() {
  const data = localStorage.getItem('menuModifications');
  console.log('📋 Données dans localStorage:', data ? JSON.parse(data) : 'Aucune donnée');
}; 