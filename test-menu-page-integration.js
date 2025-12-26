// Script de test pour vérifier l'intégration avec MenuPage.tsx
// À exécuter dans la console du navigateur après avoir ajouté un plat via l'admin

console.log('=== TEST D\'INTÉGRATION AVEC MENUPAGE.TSX ===');

// 1. Vérifier l'endpoint principal utilisé par MenuPage.tsx
console.log('1. Test de l\'endpoint /api/menu (utilisé par MenuPage.tsx):');
fetch('http://localhost:8082/api/menu')
    .then(response => {
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        console.log('✅ Menu complet récupéré:', data);
        console.log('📊 Nombre de catégories:', data.length);
        
        // Analyser chaque catégorie
        data.forEach((category, index) => {
            console.log(`\n📂 Catégorie ${index + 1}: "${category.nom}"`);
            console.log(`   - ID: ${category.id}`);
            console.log(`   - Nombre de plats: ${category.menuItems?.length || 0}`);
            
            if (category.menuItems && category.menuItems.length > 0) {
                category.menuItems.forEach((item, itemIndex) => {
                    console.log(`   - Plat ${itemIndex + 1}: ${item.nom} (${item.prix} dh)`);
                    if (item.type) {
                        console.log(`     Type: ${item.type}`);
                    }
                });
            } else {
                console.log('   - Aucun plat dans cette catégorie');
            }
        });
        
        // Compter le total des plats
        const totalPlats = data.reduce((total, category) => {
            return total + (category.menuItems?.length || 0);
        }, 0);
        console.log(`\n🎯 Total des plats dans le menu: ${totalPlats}`);
        
        // Vérifier s'il y a des plats avec le champ 'type'
        const platsAvecType = data.reduce((plats, category) => {
            if (category.menuItems) {
                const platsAvecTypeDansCategorie = category.menuItems.filter(item => item.type);
                return plats.concat(platsAvecTypeDansCategorie);
            }
            return plats;
        }, []);
        
        console.log(`\n🔍 Plats avec champ 'type' défini: ${platsAvecType.length}`);
        platsAvecType.forEach(plat => {
            console.log(`   - ${plat.nom}: type = "${plat.type}"`);
        });
        
    })
    .catch(error => {
        console.error('❌ Erreur lors de la récupération du menu:', error);
        console.log('💡 Vérifiez que le backend fonctionne sur http://localhost:8082');
    });

// 2. Vérifier l'endpoint des items individuels
console.log('\n2. Test de l\'endpoint /api/menu/items:');
fetch('http://localhost:8082/api/menu/items')
    .then(response => response.json())
    .then(data => {
        console.log('✅ Items individuels récupérés:', data.length, 'plats');
        
        // Vérifier les nouveaux plats ajoutés
        const nouveauxPlats = data.filter(item => item.type && item.type !== '');
        console.log(`\n🆕 Nouveaux plats avec type: ${nouveauxPlats.length}`);
        nouveauxPlats.forEach(plat => {
            console.log(`   - ${plat.nom} (type: ${plat.type}, prix: ${plat.prix} dh)`);
        });
    })
    .catch(error => {
        console.error('❌ Erreur lors de la récupération des items:', error);
    });

// 3. Vérifier localStorage pour comparaison
console.log('\n3. Comparaison avec localStorage:');
const menuModifications = localStorage.getItem('menuModifications');
if (menuModifications) {
    const modifications = JSON.parse(menuModifications);
    console.log('📝 Modifications dans localStorage:', Object.keys(modifications).length, 'éléments');
    
    Object.values(modifications).forEach((modification, index) => {
        if (modification && !modification.deleted) {
            console.log(`   - ${index + 1}: ${modification.nom} (source: ${modification.source})`);
        }
    });
} else {
    console.log('❌ Aucune modification trouvée dans localStorage');
}

console.log('\n=== INSTRUCTIONS DE TEST ===');
console.log('1. Assurez-vous que le backend fonctionne sur http://localhost:8082');
console.log('2. Connectez-vous en tant qu\'admin et ajoutez un nouveau plat');
console.log('3. Allez dans la page "Menu 🍽️" (sidebar)');
console.log('4. Vérifiez que le nouveau plat apparaît dans la liste');
console.log('5. Si le plat n\'apparaît pas, vérifiez les logs ci-dessus');

console.log('\n=== FIN DU TEST ===');
