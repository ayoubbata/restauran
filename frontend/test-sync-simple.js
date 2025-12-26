// Script de test simple pour la synchronisation
console.log('🧪 Test de synchronisation localStorage');

// 1. Vérifier l'état actuel
console.log('📋 État actuel du localStorage:');
const currentData = localStorage.getItem('menuModifications');
if (currentData) {
    const parsed = JSON.parse(currentData);
    console.log('✅ Données trouvées:', Object.keys(parsed).length, 'éléments');
    console.log('📊 Contenu:', parsed);
} else {
    console.log('❌ Aucune donnée trouvée');
}

// 2. Ajouter un menu de test
console.log('\n➕ Ajout d\'un menu de test...');
const testMenu = {
    id: Date.now(),
    nom: 'Test Tacos Simple',
    description: 'Tacos de test simple',
    type: 'Tacos',
    image: '/images/tacos-poulet.jpg',
    categories: [
        { nom: 'L', prix: 30 },
        { nom: 'XL', prix: 45 }
    ],
    supplements: [
        { nom: 'Fromage', prix: 3, image: '/images/fromage.jpg' }
    ],
    disponible: true,
    source: 'static'
};

const savedModifications = localStorage.getItem('menuModifications') || '{}';
const modifications = JSON.parse(savedModifications);
modifications[testMenu.id] = testMenu;
localStorage.setItem('menuModifications', JSON.stringify(modifications));

console.log('✅ Menu ajouté:', testMenu.nom);
console.log('💾 Total des menus:', Object.keys(modifications).length);

// 3. Simuler la logique de MenuPage
console.log('\n🔄 Simulation de MenuPage...');
const apiMenu = []; // Menu API vide pour le test
let modifiedMenu = apiMenu;

const modificationsToProcess = JSON.parse(localStorage.getItem('menuModifications') || '{}');
console.log('📝 Modifications à traiter:', Object.keys(modificationsToProcess).length);

Object.values(modificationsToProcess).forEach((modification, index) => {
    console.log(`🔍 Traitement élément ${index + 1}:`, modification.nom);
    
    if (modification && !modification.deleted && modification.source === 'static') {
        console.log('✅ Élément valide:', modification.nom);
        
        let categoryName = modification.type;
        if (categoryName === '__NEW__') {
            categoryName = 'Autre';
        }
        
        let targetCategory = modifiedMenu.find((cat) => 
            cat.nom.toLowerCase() === categoryName.toLowerCase()
        );
        
        if (!targetCategory) {
            targetCategory = {
                id: Date.now() + Math.random(),
                nom: categoryName,
                menuItems: []
            };
            modifiedMenu.push(targetCategory);
            console.log('📁 Nouvelle catégorie créée:', categoryName);
        } else {
            console.log('📁 Catégorie existante trouvée:', categoryName);
        }
        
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
        console.log('✅ Menu ajouté dans la catégorie:', newMenuItem.nom, '->', targetCategory.nom);
    } else {
        console.log('❌ Élément ignoré:', modification.nom);
    }
});

// 4. Afficher le résultat final
console.log('\n🎯 Menu final généré:');
if (modifiedMenu.length === 0) {
    console.log('❌ Aucune catégorie trouvée');
} else {
    modifiedMenu.forEach(category => {
        console.log(`📂 Catégorie: ${category.nom} (${category.menuItems.length} éléments)`);
        category.menuItems.forEach(item => {
            console.log(`  - ${item.nom}: ${item.prix} dh`);
        });
    });
}

console.log('\n✅ Test terminé ! Vérifiez maintenant votre application React.'); 