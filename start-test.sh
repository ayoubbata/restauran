#!/bin/bash

echo "🚀 DÉMARRAGE DU TEST"

# Vérifier que le backend fonctionne
echo "1. Vérification du backend..."
if curl -s http://localhost:8082/api/menu > /dev/null; then
    echo "✅ Backend fonctionne sur http://localhost:8082"
else
    echo "❌ Backend ne fonctionne pas sur http://localhost:8082"
    echo "   Démarrez d'abord le backend : cd backend && mvn spring-boot:run"
    exit 1
fi

# Démarrer le frontend sur un port libre
echo "2. Démarrage du frontend..."
cd frontend

# Trouver un port libre
PORT=3001
while lsof -i :$PORT > /dev/null 2>&1; do
    PORT=$((PORT + 1))
done

echo "   Frontend démarré sur http://localhost:$PORT"

# Démarrer le frontend
PORT=$PORT npm start
