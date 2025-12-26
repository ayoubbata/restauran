#!/bin/bash

echo "=== RÉINITIALISATION DE LA BASE DE DONNÉES ==="

# Arrêter le backend s'il fonctionne
echo "Arrêt du backend..."
pkill -f "spring-boot:run"
sleep 3

# Supprimer la base de données existante
echo "Suppression de la base de données existante..."
rm -f backend/data/restaurant_db.mv.db
rm -f backend/data/restaurant_db.trace.db

# Configurer pour créer une nouvelle base de données
echo "Configuration pour création d'une nouvelle base de données..."
cd backend

# Modifier application.properties pour créer une nouvelle base
sed -i '' 's/spring.jpa.hibernate.ddl-auto=update/spring.jpa.hibernate.ddl-auto=create-drop/' src/main/resources/application.properties
sed -i '' 's/spring.sql.init.mode=never/spring.sql.init.mode=always/' src/main/resources/application.properties

echo "✅ Base de données supprimée et configuration mise à jour"
echo "🔄 Redémarrez le backend pour créer une nouvelle base de données avec les migrations"
echo ""
echo "Pour redémarrer le backend :"
echo "cd backend && mvn spring-boot:run"
