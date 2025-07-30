package com.restaurant.service;

import com.restaurant.entity.Order;
import com.restaurant.entity.Delivery;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class WebSocketService {
    
    @Autowired
    private SimpMessagingTemplate messagingTemplate;
    
    public void notifyOrderUpdate(Order order) {
        // Notifier tous les clients connectés
        messagingTemplate.convertAndSend("/topic/orders", order);
        
        // Notifier spécifiquement l'utilisateur qui a passé la commande
        if (order.getUser() != null) {
            messagingTemplate.convertAndSend("/topic/orders/" + order.getUser().getId(), order);
        }
        
        // Notifier les cuisiniers
        messagingTemplate.convertAndSend("/topic/kitchen", order);
    }
    
    public void notifyDeliveryUpdate(Delivery delivery) {
        // Notifier tous les clients connectés
        messagingTemplate.convertAndSend("/topic/deliveries", delivery);
        
        // Notifier spécifiquement l'utilisateur concerné
        if (delivery.getOrder() != null && delivery.getOrder().getUser() != null) {
            messagingTemplate.convertAndSend("/topic/deliveries/" + delivery.getOrder().getUser().getId(), delivery);
        }
        
        // Notifier les livreurs
        messagingTemplate.convertAndSend("/topic/delivery-staff", delivery);
    }
    
    public void notifyNewOrder(Order order) {
        // Notifier les cuisiniers d'une nouvelle commande
        messagingTemplate.convertAndSend("/topic/kitchen/new-order", order);
    }
    
    public void notifyOrderStatusChange(Order order) {
        // Notifier le changement de statut
        messagingTemplate.convertAndSend("/topic/orders/status", order);
    }
} 