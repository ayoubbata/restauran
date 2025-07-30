package com.restaurant.controller;

import com.restaurant.entity.Delivery;
import com.restaurant.entity.Order;
import com.restaurant.entity.User;
import com.restaurant.repository.DeliveryRepository;
import com.restaurant.repository.OrderRepository;
import com.restaurant.repository.UserRepository;
import com.restaurant.service.WebSocketService;
import com.restaurant.service.DeliveryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

@RestController
@RequestMapping("/api/deliveries")
public class DeliveryController {
    @Autowired
    private DeliveryRepository deliveryRepository;
    @Autowired
    private OrderRepository orderRepository;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private WebSocketService webSocketService;
    @Autowired
    private DeliveryService deliveryService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','LIVREUR')")
    public ResponseEntity<List<Delivery>> getAllDeliveries() {
        List<Delivery> deliveries = deliveryService.getAllDeliveries();
        System.out.println("Nombre de livraisons trouvées: " + deliveries.size());
        for (Delivery delivery : deliveries) {
            System.out.println("Livraison ID: " + delivery.getId() + ", Statut: " + delivery.getStatut());
            if (delivery.getOrder() != null) {
                System.out.println("  - Commande ID: " + delivery.getOrder().getId() + ", Prix: " + delivery.getOrder().getPrixTotal());
                if (delivery.getOrder().getUser() != null) {
                    System.out.println("  - Client: " + delivery.getOrder().getUser().getNom());
                }
            }
        }
        return ResponseEntity.ok(deliveries);
    }

    @GetMapping("/history")
    @PreAuthorize("hasRole('LIVREUR')")
    public List<Delivery> getMyDeliveries(@AuthenticationPrincipal org.springframework.security.core.userdetails.User userDetails) {
        com.restaurant.entity.User livreur = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        return deliveryRepository.findByDriverId(livreur.getId());
    }

    @PostMapping("/create-test-data")
    @PreAuthorize("hasAnyRole('ADMIN')")
    public ResponseEntity<String> createTestDeliveries() {
        try {
            deliveryService.createTestDeliveries();
            return ResponseEntity.ok("Données de test créées avec succès");
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Erreur: " + e.getMessage());
        }
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN','LIVREUR')")
    public ResponseEntity<Delivery> updateDeliveryStatus(@PathVariable Long id, @RequestBody String statut) {
        String cleanStatut = statut.replaceAll("\"", "");
        Delivery delivery = deliveryService.updateDeliveryStatus(id, cleanStatut);
        return ResponseEntity.ok(delivery);
    }
} 