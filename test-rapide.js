// Test rapide pour vérifier l'intégration des menus
// À exécuter dans la console du navigateur

console.log('🧪 TEST RAPIDE - INTÉGRATION DES MENUS');

// 1. Vérifier l'API backend
fetch('http://localhost:8082/api/menu')
    .then(response => response.json())
    .then(data => {
        console.log('✅ API backend fonctionne');
        console.log(`📊 ${data.length} catégories trouvées`);
        
        // Compter les plats
        let totalPlats = 0;
        data.forEach(category => {
            totalPlats += category.menuItems?.length || 0;
        });
        console.log(`🍽️ ${totalPlats} plats au total`);
        
        // Vérifier les types
        const platsAvecType = data.reduce((plats, category) => {
            if (category.menuItems) {
                return plats.concat(category.menuItems.filter(item => item.type));
            }
            return plats;
        }, []);
        
        console.log(`🏷️ ${platsAvecType.length} plats avec type défini`);
        
        if (platsAvecType.length > 0) {
            console.log('✅ Le champ "type" est bien présent !');
        }
    })
    .catch(error => {
        console.error('❌ Erreur API backend:', error);
    });

console.log('\n📋 INSTRUCTIONS DE TEST :');
console.log('1. Connectez-vous en tant qu\'admin (admin@restaurant.com / password)');
console.log('2. Allez dans "Gestion des menus"');
console.log('3. Ajoutez un nouveau plat');
console.log('4. Allez dans "Menu 🍽️" (sidebar)');
console.log('5. Vérifiez que le nouveau plat apparaît dans la liste');

console.log('\n🎯 Le problème devrait maintenant être résolu !');
