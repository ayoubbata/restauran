-- Migration pour ajouter le champ type à la table menu_items
ALTER TABLE menu_items ADD COLUMN type VARCHAR(50);

-- Mettre à jour les types existants basés sur les catégories
UPDATE menu_items SET type = 'Burger' WHERE category_id = 1;
UPDATE menu_items SET type = 'Pizza' WHERE category_id = 2;
UPDATE menu_items SET type = 'Boisson' WHERE category_id = 3;
UPDATE menu_items SET type = 'Dessert' WHERE category_id = 4;
UPDATE menu_items SET type = 'Salade' WHERE category_id = 5;
UPDATE menu_items SET type = 'Tacos' WHERE category_id = 6;
UPDATE menu_items SET type = 'Sandwich' WHERE category_id = 7;
UPDATE menu_items SET type = 'Passticio' WHERE category_id = 8;

-- Mettre à jour les types spécifiques pour certains plats
UPDATE menu_items SET type = 'Accompagnement' WHERE nom = 'Frites';
