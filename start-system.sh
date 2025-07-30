#!/bin/bash

echo "=== DÉMARRAGE DU SYSTÈME COMPLET ==="

# Démarrer le backend avec persistance
echo "Démarrage du backend..."
./start-backend-persistent.sh &
BACKEND_PID=$!

# Attendre que le backend démarre
echo "Attente du démarrage du backend..."
sleep 30

# Démarrer le frontend
echo "Démarrage du frontend..."
./start-frontend.sh &
FRONTEND_PID=$!

echo "=== SYSTÈME DÉMARRÉ ==="
echo "Backend: http://localhost:8082"
echo "Frontend: http://localhost:3000"
echo ""
echo "Pour arrêter le système, utilisez: pkill -f 'spring-boot:run' && pkill -f 'react-scripts'"

# Attendre que les processus se terminent
wait $BACKEND_PID $FRONTEND_PID 