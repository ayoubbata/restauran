package com.restaurant.service;

import com.restaurant.entity.Delivery;
import com.restaurant.entity.Order;
import com.restaurant.entity.User;
import com.restaurant.repository.DeliveryRepository;
import com.restaurant.repository.OrderRepository;
import com.restaurant.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.stream.Collectors;

import java.util.List;
import java.util.Optional;

@Service
public class DeliveryService {
    
    @Autowired
    private DeliveryRepository deliveryRepository;
    
    @Autowired
    private OrderRepository orderRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private WebSocketService webSocketService;
    
    /**
     * Crée automatiquement une livraison pour une commande acceptée
     */
    @Transactional
    public Delivery createDeliveryForOrder(Long orderId) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new RuntimeException("Commande non trouvée: " + orderId));
        
        // Vérifier si une livraison existe déjà pour cette commande
        if (deliveryRepository.findByOrderId(orderId).isPresent()) {
            throw new RuntimeException("Une livraison existe déjà pour cette commande");
        }
        
        // Trouver un livreur disponible
        List<User> livreurs = userRepository.findAll().stream()
            .filter(user -> "LIVREUR".equals(user.getRole()))
            .collect(Collectors.toList());
        if (livreurs.isEmpty()) {
            throw new RuntimeException("Aucun livreur disponible");
        }
        User livreur = livreurs.get(0);
        
        // Créer la livraison
        Delivery delivery = new Delivery();
        delivery.setOrder(order);
        delivery.setDriver(livreur);
        delivery.setStatut("ASSIGNEE");
        
        Delivery savedDelivery = deliveryRepository.save(delivery);
        
        // Notifier via WebSocket
        webSocketService.notifyDeliveryUpdate(savedDelivery);
        
        return savedDelivery;
    }
    
    /**
     * Récupère toutes les livraisons
     */
    public List<Delivery> getAllDeliveries() {
        return deliveryRepository.findAll();
    }
    
    /**
     * Met à jour le statut d'une livraison
     */
    @Transactional
    public Delivery updateDeliveryStatus(Long deliveryId, String newStatus) {
        Delivery delivery = deliveryRepository.findById(deliveryId)
            .orElseThrow(() -> new RuntimeException("Livraison non trouvée: " + deliveryId));
        
        delivery.setStatut(newStatus);
        Delivery updatedDelivery = deliveryRepository.save(delivery);
        
        // Notifier via WebSocket
        webSocketService.notifyDeliveryUpdate(updatedDelivery);
        
        return updatedDelivery;
    }
    
    /**
     * Crée des livraisons de test pour toutes les commandes existantes
     */
    @Transactional
    public void createTestDeliveries() {
        List<Order> orders = orderRepository.findAll();
        List<User> livreurs = userRepository.findAll().stream()
            .filter(user -> "LIVREUR".equals(user.getRole()))
            .collect(Collectors.toList());
        
        if (orders.isEmpty() || livreurs.isEmpty()) {
            throw new RuntimeException("Pas de commandes ou livreur trouvé");
        }
        
        User livreur = livreurs.get(0);
        
        for (int i = 0; i < Math.min(3, orders.size()); i++) {
            Order order = orders.get(i);
            
            // Vérifier si une livraison existe déjà
            if (deliveryRepository.findByOrderId(order.getId()).isPresent()) {
                continue;
            }
            
            Delivery delivery = new Delivery();
            delivery.setOrder(order);
            delivery.setDriver(livreur);
            
            switch (i) {
                case 0:
                    delivery.setStatut("ASSIGNEE");
                    break;
                case 1:
                    delivery.setStatut("RAMASSEE");
                    break;
                case 2:
                    delivery.setStatut("LIVREE");
                    break;
            }
            
            deliveryRepository.save(delivery);
            System.out.println("Livraison créée pour la commande " + order.getId());
        }
    }
} 