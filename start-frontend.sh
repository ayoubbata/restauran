#!/bin/bash

echo "=== DÉMARRAGE DU FRONTEND ==="

# Arrêter le frontend s'il fonctionne
echo "Arrêt du frontend existant..."
pkill -f "react-scripts"

# Attendre un peu
sleep 2

# Démarrer le frontend
echo "Démarrage du frontend..."
cd frontend && npm start 