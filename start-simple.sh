#!/bin/bash

echo "=== DÉMARRAGE SIMPLE DU BACKEND ==="

# Arrêter tous les processus existants
pkill -f "spring-boot:run"
pkill -f "java.*backend"

# Attendre que les processus se terminent
sleep 3

# Créer le dossier data s'il n'existe pas
mkdir -p backend/data

# Supprimer l'ancienne base de données
rm -f backend/data/restaurant_db.*

echo "Démarrage du backend avec configuration persistante..."

# Démarrer le backend avec les bonnes propriétés
cd backend && mvn spring-boot:run \
  -Dspring.datasource.url="jdbc:h2:file:./data/restaurant_db;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE" \
  -Dspring.jpa.hibernate.ddl-auto=create-drop \
  -Dspring.sql.init.mode=always \
  -Dspring.jpa.defer-datasource-initialization=true \
  -Dserver.port=8082 &

echo "Backend en cours de démarrage..."
echo "Attendez 20 secondes pour que le backend soit prêt..." 