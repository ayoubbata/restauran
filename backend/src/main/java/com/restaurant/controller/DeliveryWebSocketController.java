package com.restaurant.controller;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import java.util.concurrent.ConcurrentHashMap;

@Controller
public class DeliveryWebSocketController {
    private final SimpMessagingTemplate messagingTemplate;
    // Stockage en mémoire des positions des livreurs (clé: userId, valeur: [lat, lng])
    private static final ConcurrentHashMap<Long, double[]> driverLocations = new ConcurrentHashMap<>();

    public DeliveryWebSocketController(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    @MessageMapping("/delivery/location")
    public void receiveLocation(@Payload DeliveryLocationMessage message) {
        // Stocker la position
        driverLocations.put(message.getDriverId(), new double[]{message.getLatitude(), message.getLongitude()});
        // Diffuser la position à tous les admins/clients
        messagingTemplate.convertAndSend("/topic/delivery-location", message);
    }

    // Classe interne pour le message de position
    public static class DeliveryLocationMessage {
        private Long driverId;
        private double latitude;
        private double longitude;
        // getters/setters
        public Long getDriverId() { return driverId; }
        public void setDriverId(Long driverId) { this.driverId = driverId; }
        public double getLatitude() { return latitude; }
        public void setLatitude(double latitude) { this.latitude = latitude; }
        public double getLongitude() { return longitude; }
        public void setLongitude(double longitude) { this.longitude = longitude; }
    }

    // Méthode utilitaire pour récupérer la position d'un livreur
    public static double[] getDriverLocation(Long driverId) {
        return driverLocations.get(driverId);
    }

    // Méthode utilitaire pour récupérer toutes les positions des livreurs
    public static ConcurrentHashMap<Long, double[]> getAllDriverLocations() {
        return driverLocations;
    }
} 