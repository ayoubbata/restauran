// Script de débogage complet pour la synchronisation
console.log('🔍 Débogage complet de la synchronisation...');

// 1. Vérifier les données actuelles
const data = localStorage.getItem('menuModifications');
console.log('📋 Données dans localStorage:', data ? JSON.parse(data) : 'Aucune donnée');

// 2. Créer un menu de test avec toutes les propriétés nécessaires
const testMenu = {
  id: Date.now(),
  nom: 'Test Debug Tacos',
  description: 'Tacos de test pour débogage',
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
const modifications = data ? JSON.parse(data) : {};
modifications[testMenu.id] = testMenu;
localStorage.setItem('menuModifications', JSON.stringify(modifications));

console.log('✅ Menu de test ajouté:', testMenu);
console.log('💾 Total des menus:', Object.keys(modifications).length);

// 4. Fonction pour simuler le chargement de MenuPage
window.simulateMenuLoad = function() {
  console.log('🔄 Simulation du chargement de MenuPage...');
  
  // Simuler les données API (vides pour le test)
  const apiMenu = [];
  
  // Simuler les modifications
  const savedModifications = localStorage.getItem('menuModifications');
  let modifiedMenu = apiMenu;
  
  if (savedModifications) {
    try {
      const modifications = JSON.parse(savedModifications);
      console.log('📝 Modifications trouvées:', modifications);
      
      // Ajouter les nouveaux éléments
      Object.values(modifications).forEach((modification) => {
        console.log('🔍 Vérification de modification:', modification);
        
        if (modification && !modification.deleted && modification.source === 'static') {
          console.log('✅ Modification valide trouvée:', modification);
          
          // Pour les éléments statiques, on les considère toujours comme nouveaux
          const isNewItem = modification.source === 'static';
          console.log('🔍 Est-ce un nouvel élément?', isNewItem);
          
          if (isNewItem) {
            console.log('🆕 Nouvel élément détecté:', modification);
            
            // C'est un nouvel élément, l'ajouter à la catégorie appropriée
            let categoryName = modification.type;
            
            // Gérer le cas où le type est "__NEW__"
            if (categoryName === '__NEW__') {
              categoryName = 'Autre';
            }
            
            console.log('📂 Recherche de catégorie:', categoryName);
            
            let targetCategory = modifiedMenu.find((cat) => 
              cat.nom.toLowerCase() === categoryName.toLowerCase()
            );
            
            if (!targetCategory) {
              // Créer une nouvelle catégorie si elle n'existe pas
              targetCategory = {
                id: Date.now() + Math.random(),
                nom: categoryName,
                menuItems: []
              };
              modifiedMenu.push(targetCategory);
              console.log('📁 Nouvelle catégorie créée:', targetCategory);
            } else {
              console.log('📁 Catégorie existante trouvée:', targetCategory);
            }
            
            // Convertir le format AdminMenusPage vers MenuPage
            const newMenuItem = {
              id: modification.id,
              nom: modification.nom,
              description: modification.description,
              prix: modification.categories?.[0]?.prix || 0,
              imageUrl: modification.image,
              disponible: modification.disponible,
              category: { id: targetCategory.id, nom: targetCategory.nom }
            };
            
            targetCategory.menuItems.push(newMenuItem);
            console.log('✅ Nouveau menu ajouté:', newMenuItem);
          }
        } else {
          console.log('❌ Modification ignorée:', modification);
        }
      });
      
      console.log('🎯 Menu final:', modifiedMenu);
      
    } catch (error) {
      console.error('❌ Erreur lors du traitement:', error);
    }
  }
};

// 5. Fonction pour nettoyer
window.clearAllData = function() {
  localStorage.removeItem('menuModifications');
  console.log('🧹 Toutes les données supprimées');
  location.reload();
};

console.log('🎯 Instructions:');
console.log('1. Allez dans la page "Menu"');
console.log('2. Vérifiez si "Test Debug Tacos" apparaît');
console.log('3. Utilisez simulateMenuLoad() pour tester la logique');
console.log('4. Utilisez clearAllData() pour nettoyer'); 