// Script de test pour vérifier l'intégration des menus
// À exécuter dans la console du navigateur après avoir ajouté un plat via l'admin

console.log('=== TEST D\'INTÉGRATION DES MENUS ===');

// 1. Vérifier les plats dans localStorage (AdminMenusPage)
console.log('1. Plats dans localStorage (AdminMenusPage):');
const menuModifications = localStorage.getItem('menuModifications');
if (menuModifications) {
    console.log('Modifications sauvegardées:', JSON.parse(menuModifications));
} else {
    console.log('Aucune modification trouvée dans localStorage');
}

// 2. Vérifier les plats via l'API backend
console.log('\n2. Test de l\'API backend:');
fetch('http://localhost:8082/api/menu/items')
    .then(response => response.json())
    .then(data => {
        console.log('Plats via API backend:', data);
        console.log('Nombre de plats via API:', data.length);
        
        // Vérifier si les nouveaux plats sont présents
        const newPlats = data.filter(item => item.type && item.type !== '');
        console.log('Plats avec type défini:', newPlats);
    })
    .catch(error => {
        console.error('Erreur API backend:', error);
    });

// 3. Vérifier les plats via l'endpoint principal
console.log('\n3. Test de l\'endpoint principal /api/menu:');
fetch('http://localhost:8082/api/menu')
    .then(response => response.json())
    .then(data => {
        console.log('Menu complet via API:', data);
        console.log('Nombre de catégories:', data.length);
        
        // Compter tous les plats
        let totalPlats = 0;
        data.forEach(category => {
            console.log(`Catégorie "${category.nom}": ${category.menuItems?.length || 0} plats`);
            totalPlats += category.menuItems?.length || 0;
        });
        console.log('Total des plats:', totalPlats);
    })
    .catch(error => {
        console.error('Erreur endpoint principal:', error);
    });

console.log('\n=== FIN DU TEST ===');
console.log('Si vous voyez les nouveaux plats dans les résultats API, ils devraient apparaître dans la page Menu principale.');
