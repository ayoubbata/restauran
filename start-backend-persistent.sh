#!/bin/bash

echo "=== DÉMARRAGE DU BACKEND AVEC PERSISTANCE AUTOMATIQUE ==="

# Arrêter le backend s'il fonctionne
echo "Arrêt du backend existant..."
pkill -f "spring-boot:run"
sleep 2

# Vérifier si le fichier de base de données existe
if [ ! -f "backend/data/restaurant_db.mv.db" ]; then
    echo "Base de données non trouvée. Configuration pour initialisation..."
    # Configuration pour créer la base de données et initialiser les données
    sed -i '' 's/spring.jpa.hibernate.ddl-auto=update/spring.jpa.hibernate.ddl-auto=create-drop/' backend/src/main/resources/application.properties
    sed -i '' 's/spring.sql.init.mode=never/spring.sql.init.mode=always/' backend/src/main/resources/application.properties
    sed -i '' 's/spring.jpa.hibernate.hbm2ddl.auto=update/spring.jpa.hibernate.hbm2ddl.auto=create-drop/' backend/src/main/resources/application.properties
    
    # Démarrer le backend pour initialisation
    echo "Démarrage du backend pour initialisation..."
    cd backend && mvn spring-boot:run &
    BACKEND_PID=$!
    
    # Attendre que le backend démarre et initialise les données
    echo "Attente de l'initialisation..."
    sleep 30
    
    # Arrêter le backend
    echo "Arrêt du backend après initialisation..."
    kill $BACKEND_PID
    sleep 5
    
    # Configuration pour persistance
    echo "Configuration pour persistance..."
    sed -i '' 's/spring.jpa.hibernate.ddl-auto=create-drop/spring.jpa.hibernate.ddl-auto=update/' backend/src/main/resources/application.properties
    sed -i '' 's/spring.sql.init.mode=always/spring.sql.init.mode=never/' backend/src/main/resources/application.properties
    sed -i '' 's/spring.jpa.hibernate.hbm2ddl.auto=create-drop/spring.jpa.hibernate.hbm2ddl.auto=update/' backend/src/main/resources/application.properties
else
    echo "Base de données trouvée. Configuration pour persistance..."
    # Configuration pour utiliser la base de données existante
    sed -i '' 's/spring.jpa.hibernate.ddl-auto=create-drop/spring.jpa.hibernate.ddl-auto=update/' backend/src/main/resources/application.properties
    sed -i '' 's/spring.sql.init.mode=always/spring.sql.init.mode=never/' backend/src/main/resources/application.properties
    sed -i '' 's/spring.jpa.hibernate.hbm2ddl.auto=create-drop/spring.jpa.hibernate.hbm2ddl.auto=update/' backend/src/main/resources/application.properties
fi

# Démarrer le backend final
echo "Démarrage du backend final..."
cd backend && mvn spring-boot:run 