package com.restaurant.service;

import com.restaurant.entity.Category;
import com.restaurant.entity.MenuItem;
import com.restaurant.repository.CategoryRepository;
import com.restaurant.repository.MenuItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MenuService {
    @Autowired
    private CategoryRepository categoryRepository;
    @Autowired
    private MenuItemRepository menuItemRepository;

    // Catégories
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }
    public Category createCategory(Category category) {
        return categoryRepository.save(category);
    }
    public Category updateCategory(Long id, Category category) {
        Category existing = categoryRepository.findById(id).orElseThrow();
        existing.setNom(category.getNom());
        return categoryRepository.save(existing);
    }
    public void deleteCategory(Long id) {
        categoryRepository.deleteById(id);
    }

    // MenuItems
    public List<MenuItem> getAllMenuItems() {
        return menuItemRepository.findAll();
    }
    public MenuItem createMenuItem(MenuItem item) {
        return menuItemRepository.save(item);
    }
    public MenuItem updateMenuItem(Long id, MenuItem item) {
        MenuItem existing = menuItemRepository.findById(id).orElseThrow();
        existing.setNom(item.getNom());
        existing.setDescription(item.getDescription());
        existing.setPrix(item.getPrix());
        existing.setImageUrl(item.getImageUrl());
        existing.setType(item.getType());
        existing.setDisponible(item.getDisponible());
        existing.setCategory(item.getCategory());
        return menuItemRepository.save(existing);
    }
    public void deleteMenuItem(Long id) {
        menuItemRepository.deleteById(id);
    }

    // Lister le menu (catégories + articles)
    public List<Category> getMenuWithItems() {
        List<Category> categories = categoryRepository.findAll();
        categories.forEach(cat -> cat.setMenuItems(menuItemRepository.findAll().stream().filter(item -> item.getCategory().getId().equals(cat.getId())).toList()));
        return categories;
    }
} 