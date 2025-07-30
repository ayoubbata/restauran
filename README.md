# Restaurant App – Gestion Professionnelle de Restaurant

## Architecture
- **Backend** : Spring Boot (Java 17+), MySQL, Spring Security (JWT), REST API
- **Frontend** : React (TypeScript), Redux Toolkit, Material UI
- **Déploiement** : Docker, Docker Compose

## Fonctionnalités principales
- Gestion du menu (CRUD)
- Authentification JWT (clients, cuisine, livreurs, admin)
- Commandes clients, suivi en temps réel
- Attribution et suivi des livraisons
- Tableau de bord admin (statistiques, rapports)

## Structure du projet
```
/restaurant-app/
  backend/         # Spring Boot, API REST, MySQL
  frontend/        # React, Redux, UI
  docker-compose.yml
  README.md
```

## Prérequis
- Docker & Docker Compose
- Java 17+ (pour développement backend)
- Node.js 18+ (pour développement frontend)

## Lancement rapide (en local)
```bash
git clone <repo-url>
cd restaurant-app
docker-compose up --build
```
- Accès API : http://localhost:8080/api
- Accès Frontend : http://localhost:3000

## Configuration
- Les variables d’environnement sont dans `backend/src/main/resources/application.properties` et `.env` côté frontend.

## Documentation API
- Swagger UI : http://localhost:8080/swagger-ui.html

## Auteurs
- Projet généré par IA, à personnaliser selon vos besoins. 