-- Insertion d'utilisateurs par défaut (seulement s'ils n'existent pas)
-- Mot de passe: password (encodé avec BCrypt)
MERGE INTO users (id, nom, email, password, role, adresse) KEY(email) VALUES 
(1, 'Admin', 'admin@restaurant.com', '$2a$10$CYZQqz4NgvggpR4Brycb/./RZL8fxA6zYSmZd04qKzcoyqgo7Zm2u', 'ADMIN', '123 Rue Admin'),
(2, 'Client Test', 'client@restaurant.com', '$2a$10$CYZQqz4NgvggpR4Brycb/./RZL8fxA6zYSmZd04qKzcoyqgo7Zm2u', 'CLIENT', '456 Rue Client'),
(3, 'Cuisine', 'cuisine@restaurant.com', '$2a$10$CYZQqz4NgvggpR4Brycb/./RZL8fxA6zYSmZd04qKzcoyqgo7Zm2u', 'CUISINE', '789 Rue Cuisine'),
(4, 'Livreur', 'livreur@restaurant.com', '$2a$10$CYZQqz4NgvggpR4Brycb/./RZL8fxA6zYSmZd04qKzcoyqgo7Zm2u', 'LIVREUR', '321 Rue Livreur');

-- Insertion des catégories de base (seulement si elles n'existent pas)
MERGE INTO categories (id, nom) KEY(id) VALUES 
(1, 'Burgers'),
(2, 'Pizzas'),
(3, 'Boissons'),
(4, 'Desserts'),
(5, 'Salades'),
(6, 'Tacos'),
(7, 'Sandwiches'),
(8, 'Passticio');

-- Insertion des éléments du menu
INSERT INTO menu_items (nom, description, prix, disponible, image_url, category_id, type) VALUES 
('Cheeseburger', 'Burger avec fromage, salade et tomate', 12.50, true, '/images/cheeseburger.jpg', 1, 'Burger'),
('Crispy Burger', 'Burger avec poulet pané', 13.50, true, '/images/crispyburger.jpg', 1, 'Burger'),
('Black Burger', 'Burger avec pain noir et steak', 15.00, true, '/images/blackburger.jpg', 1, 'Burger'),
('Pizza Margherita', 'Pizza avec mozzarella et basilic', 14.00, true, '/images/pizza-margherita.jpg', 2, 'Pizza'),
('Pizza 4 Saisons', 'Pizza avec 4 garnitures différentes', 16.50, true, '/images/pizza-4-seasons.jpg', 2, 'Pizza'),
('Pizza Fruits de Mer', 'Pizza avec fruits de mer', 18.00, true, '/images/pizza-fruits-de-mer.jpg', 2, 'Pizza'),
('Coca-Cola', 'Boisson gazeuse 33cl', 3.00, true, '/images/coca-cola.jpg', 3, 'Boisson'),
('Fanta', 'Boisson gazeuse orange 33cl', 3.00, true, '/images/fanta.jpg', 3, 'Boisson'),
('Pepsi', 'Boisson gazeuse 33cl', 3.00, true, '/images/pepsi.jpg', 3, 'Boisson'),
('Sprite', 'Boisson gazeuse citron 33cl', 3.00, true, '/images/sprite.jpg', 3, 'Boisson'),
('Jus d''Orange', 'Jus d''orange frais', 4.00, true, '/images/jus-orange.jpg', 3, 'Boisson'),
('Jus de Citron', 'Jus de citron frais', 4.00, true, '/images/jus-citron.jpg', 3, 'Boisson'),
('Salade César', 'Salade avec poulet et parmesan', 11.00, true, '/images/salade-cesar.jpg', 5, 'Salade'),
('Salade Rapide', 'Salade légère avec vinaigrette', 8.50, true, '/images/salade-rapide.jpg', 5, 'Salade'),
('Salade Fruits de Mer', 'Salade avec fruits de mer', 13.00, true, '/images/salade-fruit-de-mer.jpg', 5, 'Salade'),
('Tacos Mixte', 'Tacos avec viande et poulet', 9.50, true, '/images/tacos-mixte.jpg', 6, 'Tacos'),
('Tacos Poulet', 'Tacos avec poulet', 8.50, true, '/images/tacos-poulet.jpg', 6, 'Tacos'),
('Tacos Viande Hachée', 'Tacos avec viande hachée', 8.50, true, '/images/tacos-viande-hachee.jpg', 6, 'Tacos'),
('Tacos Gratiné', 'Tacos gratiné au fromage', 10.00, true, '/images/tacos-gratine.jpg', 6, 'Tacos'),
('Sandwich Mixte', 'Sandwich avec jambon et fromage', 7.50, true, '/images/sandwich-mixte.jpg', 7, 'Sandwich'),
('Sandwich Poulet', 'Sandwich avec poulet', 8.00, true, '/images/sandwich-poulet.jpg', 7, 'Sandwich'),
('Sandwich Thon', 'Sandwich avec thon', 7.00, true, '/images/sandwich-thon.jpg', 7, 'Sandwich'),
('Passticio Mixte', 'Passticio avec viande et poulet', 12.00, true, '/images/passticio-mixte.jpg', 8, 'Passticio'),
('Passticio Poulet', 'Passticio avec poulet', 11.00, true, '/images/passticio-poulet.jpg', 8, 'Passticio'),
('Passticio Viande Hachée', 'Passticio avec viande hachée', 11.00, true, '/images/passticio-viande-hachee.jpg', 8, 'Passticio'),
('Frites', 'Frites maison', 4.50, true, '/images/frites.jpg', 1, 'Accompagnement');

-- Insertion d'adresses de test
INSERT INTO address (city, country, postal_code, street, latitude, longitude, user_id) VALUES 
('Casablanca', 'Maroc', '20000', '123 Rue Mohammed V', 33.5731, -7.5898, 2),
('Casablanca', 'Maroc', '20000', '456 Avenue Hassan II', 33.5951, -7.6324, 2),
('Casablanca', 'Maroc', '20000', '789 Boulevard Anfa', 33.6089, -7.6328, 2);

-- Insertion de commandes de test
INSERT INTO orders (prix_total, created_at, statut, user_id, address_id, client_email, client_nom, client_prenom, client_telephone) VALUES 
(25.50, CURRENT_TIMESTAMP, 'EN_ATTENTE', 2, 1, 'client@restaurant.com', 'Client Test', 'John', '0612345678'),
(32.00, CURRENT_TIMESTAMP, 'EN_ATTENTE', 2, 2, 'client@restaurant.com', 'Client Test', 'John', '0612345678'),
(18.50, CURRENT_TIMESTAMP, 'EN_ATTENTE', 2, 3, 'client@restaurant.com', 'Client Test', 'John', '0612345678');

-- Insertion d'éléments de commande
INSERT INTO order_items (quantite, menu_item_id, order_id, options_json) VALUES 
(2, 1, 1, '["Extra fromage", "Sans oignon"]'),
(1, 4, 1, '["Extra mozzarella"]'),
(1, 7, 2, '[]'),
(1, 13, 2, '["Extra parmesan"]'),
(1, 16, 2, '["Extra sauce"]'),
(1, 26, 3, '["Sauce ketchup"]');

-- Insertion de livraisons de test (seulement si elles n'existent pas)
MERGE INTO deliveries (id, order_id, driver_id, statut, pickup_time, delivered_time) KEY(order_id) VALUES 
(1, 1, 4, 'ASSIGNEE', NULL, NULL),
(2, 2, 4, 'RAMASSEE', CURRENT_TIMESTAMP, NULL),
(3, 3, 4, 'LIVREE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP); 