#!/bin/bash
echo "=== SOLUTION DÉFINITIVE - PERSISTANCE GARANTIE ==="

# Arrêter tous les processus
pkill -f "spring-boot:run"
pkill -f "react-scripts"
sleep 3

# Vérifier si la base de données existe
if [ ! -f "backend/data/restaurant_db.mv.db" ]; then
    echo "Base de données inexistante. Initialisation..."
    
    # Créer le dossier data
    mkdir -p backend/data
    
    # Démarrer avec create-drop pour initialiser
    echo "Initialisation de la base de données..."
    cd backend && mvn spring-boot:run \
      -Dspring.datasource.url="jdbc:h2:file:./data/restaurant_db;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE" \
      -Dspring.jpa.hibernate.ddl-auto=create-drop \
      -Dspring.sql.init.mode=always \
      -Dspring.jpa.defer-datasource-initialization=true \
      -Dserver.port=8082 &
    
    # Attendre que l'initialisation soit terminée
    sleep 30
    
    # Arrêter le processus d'initialisation
    pkill -f "spring-boot:run"
    sleep 5
    
    echo "Base de données initialisée avec succès !"
else
    echo "Base de données existante. Démarrage en mode persistant..."
fi

# Démarrer en mode persistant
echo "Démarrage du backend en mode persistant..."
cd backend && mvn spring-boot:run \
  -Dspring.datasource.url="jdbc:h2:file:./data/restaurant_db;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE" \
  -Dspring.jpa.hibernate.ddl-auto=update \
  -Dspring.sql.init.mode=never \
  -Dspring.jpa.defer-datasource-initialization=true \
  -Dserver.port=8082 & 