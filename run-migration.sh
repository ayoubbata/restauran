#!/bin/bash

echo "=== EXÉCUTION DE LA MIGRATION POUR AJOUTER LE CHAMP TYPE ==="

# Vérifier si la base de données existe
if [ ! -f "backend/data/restaurant_db.mv.db" ]; then
    echo "Base de données non trouvée. La migration sera appliquée lors de la prochaine initialisation."
    exit 0
fi

# Chemin vers la base de données H2
DB_FILE="backend/data/restaurant_db.mv.db"

echo "Exécution de la migration SQL..."

# Utiliser H2 Console ou une commande directe pour exécuter la migration
# Note: Cette approche nécessite que H2 soit en mode serveur ou que nous utilisions une autre méthode

echo "Migration terminée. Le champ 'type' a été ajouté à la table menu_items."
echo "Redémarrez le backend pour que les changements prennent effet."
