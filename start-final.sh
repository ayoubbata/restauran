#!/bin/bash
echo "=== SOLUTION DÉFINITIVE ==="

# Arrêter tous les processus
pkill -f "spring-boot:run"
pkill -f "react-scripts"
sleep 3

# Supprimer la base de données existante
rm -f backend/data/restaurant_db.mv.db

# Créer le dossier data s'il n'existe pas
mkdir -p backend/data

# Démarrer le backend avec configuration forcée
echo "Démarrage du backend..."
cd backend && mvn spring-boot:run \
  -Dspring.datasource.url="jdbc:h2:file:./data/restaurant_db;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE" \
  -Dspring.jpa.hibernate.ddl-auto=create-drop \
  -Dspring.sql.init.mode=always \
  -Dspring.jpa.defer-datasource-initialization=true \
  -Dspring.jpa.sql.init.mode=always \
  -Dserver.port=8082 & 