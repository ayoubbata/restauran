#!/bin/bash
echo "=== DÉMARRAGE DU BACKEND AVEC CONFIGURATION FORCÉE ==="

# Arrêter le backend existant
pkill -f "spring-boot:run"
sleep 2

# Supprimer la base de données existante
rm -f backend/data/restaurant_db.mv.db

# Démarrer le backend avec des propriétés système forcées
cd backend && mvn spring-boot:run \
  -Dspring.datasource.url="jdbc:h2:file:./data/restaurant_db;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE" \
  -Dspring.jpa.hibernate.ddl-auto=create-drop \
  -Dspring.sql.init.mode=always \
  -Dspring.jpa.defer-datasource-initialization=true \
  -Dspring.jpa.sql.init.mode=always 