package com.restaurant.controller;

import com.restaurant.entity.Order;
import com.restaurant.entity.User;
import com.restaurant.repository.OrderRepository;
import com.restaurant.repository.UserRepository;
import com.restaurant.service.WebSocketService;
import com.restaurant.service.DeliveryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import com.restaurant.dto.CreateOrderRequest;
import com.restaurant.dto.OrderItemDto;
import com.restaurant.entity.Address;
import com.restaurant.entity.MenuItem;
import com.restaurant.entity.OrderItem;
import com.restaurant.repository.AddressRepository;
import com.restaurant.repository.MenuItemRepository;
import java.time.LocalDateTime;
import java.util.ArrayList;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.Authentication;
import java.util.Optional;



@RestController
@RequestMapping("/api/orders")
public class OrderController {
    @Autowired
    private OrderRepository orderRepository;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private WebSocketService webSocketService;
    @Autowired
    private DeliveryService deliveryService;
    @Autowired
    private AddressRepository addressRepository;
    @Autowired
    private MenuItemRepository menuItemRepository;





    @PostMapping
    public ResponseEntity<Order> createOrder(@RequestBody CreateOrderRequest request) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        System.out.println("EMAIL AUTH: " + email);
        System.out.println("UTILISATEURS EN BASE:");
        userRepository.findAll().forEach(u -> System.out.println("- " + u.getEmail()));
        User user = userRepository.findByEmail(email).orElseThrow();
        // LOG pour debug
        System.out.println("addressId: " + request.getAddressId());
        System.out.println("adresse: " + request.getAdresse());
        System.out.println("latitude: " + request.getLatitude());
        System.out.println("longitude: " + request.getLongitude());
        Address address;
        if (request.getAddressId() != null) {
            address = addressRepository.findById(request.getAddressId())
                .orElseThrow(() -> new RuntimeException("Adresse de livraison introuvable pour l'id : " + request.getAddressId()));
        } else if (request.getAdresse() != null && !request.getAdresse().isEmpty()) {
            address = new Address();
            address.setStreet(request.getAdresse());
            address.setLatitude(request.getLatitude());
            address.setLongitude(request.getLongitude());
            address.setUser(user);
            addressRepository.save(address);
        } else {
            throw new RuntimeException("Aucune adresse de livraison fournie.");
        }
        Order order = new Order();
        order.setUser(user);
        order.setAddress(address);
        order.setStatut("EN_ATTENTE");
        order.setCreatedAt(LocalDateTime.now());
        // Ajout infos client
        order.setClientNom(request.getClientNom());
        order.setClientPrenom(request.getClientPrenom());
        order.setClientTelephone(request.getClientTelephone());
        order.setClientEmail(request.getClientEmail());
        if (request.getDeliveryTime() != null) {
            order.setScheduledTime(LocalDateTime.parse(request.getDeliveryTime()));
        }
        List<OrderItem> orderItems = new ArrayList<>();
        for (OrderItemDto itemDto : request.getItems()) {
            MenuItem menuItem = menuItemRepository.findById(itemDto.getMenuItemId()).orElseThrow();
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setMenuItem(menuItem);
            orderItem.setQuantite(itemDto.getQuantity());
            orderItem.setOptionsJson(itemDto.getSpecialInstructions());
            orderItems.add(orderItem);
        }
        order.setItems(orderItems);
        // Utiliser le prix total calculé côté frontend (qui inclut les suppléments)
        order.setPrixTotal(request.getPrixTotal() != null ? request.getPrixTotal() : 0.0);
        orderRepository.save(order);
        webSocketService.notifyNewOrder(order);
        webSocketService.notifyOrderUpdate(order);
        return ResponseEntity.ok(order);
    }

    @GetMapping
    public ResponseEntity<List<Order>> getUserOrders(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        
        // Retourner les commandes de l'utilisateur connecté
        List<Order> orders = orderRepository.findByUser(user);
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/livreur")
    @PreAuthorize("hasRole('LIVREUR')")
    public ResponseEntity<List<Order>> getLivreurOrders() {
        // Retourner les commandes EN_ATTENTE, EN_PREPARATION et EN_LIVRAISON
        List<Order> ordersEnAttente = orderRepository.findByStatut("EN_ATTENTE");
        List<Order> ordersEnPreparation = orderRepository.findByStatut("EN_PREPARATION");
        List<Order> ordersEnLivraison = orderRepository.findByStatut("EN_LIVRAISON");
        
        List<Order> allOrders = new ArrayList<>();
        allOrders.addAll(ordersEnAttente);
        allOrders.addAll(ordersEnPreparation);
        allOrders.addAll(ordersEnLivraison);
        
        return ResponseEntity.ok(allOrders);
    }

    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('ADMIN','CUISINE')")
    public ResponseEntity<List<Order>> getAllOrders() {
        List<Order> orders = orderRepository.findAll();
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/history")
    @PreAuthorize("hasAnyRole('ADMIN','LIVREUR')")
    public List<Order> getAllOrdersHistory() {
        return orderRepository.findAll();
    }

    @GetMapping("/next")
    @PreAuthorize("hasAnyRole('ADMIN','LIVREUR')")
    public Order getNextOrderToAccept() {
        return orderRepository.findFirstByStatutInOrderByCreatedAtDesc(List.of("EN_ATTENTE", "EN_PREPARATION")).orElse(null);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getOrderById(@PathVariable Long id) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        User user = userRepository.findByEmail(email).orElseThrow();
        Optional<Order> orderOpt = orderRepository.findById(id);
        if (orderOpt.isEmpty()) {
            return ResponseEntity.status(404).body("Commande introuvable");
        }
        Order order = orderOpt.get();
        // Autoriser si ADMIN ou propriétaire (par email)
        if (!order.getUser().getEmail().equals(user.getEmail()) && !"ADMIN".equals(user.getRole())) {
            return ResponseEntity.status(403).body("Accès refusé");
        }
        return ResponseEntity.ok(order);
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN','CUISINE')")
    public ResponseEntity<Order> updateOrderStatus(@PathVariable Long id, @RequestBody String statut) {
        Order order = orderRepository.findById(id).orElseThrow();
        order.setStatut(statut.replaceAll("\"", "")); // pour gérer le JSON string
        orderRepository.save(order);
        
        // Notifier via WebSocket
        webSocketService.notifyOrderStatusChange(order);
        webSocketService.notifyOrderUpdate(order);
        
        return ResponseEntity.ok(order);
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateOrderStatusWithTransition(@PathVariable Long id, @RequestBody String newStatus) {
        System.out.println("=== DEBUG updateOrderStatus ===");
        System.out.println("Order ID: " + id);
        System.out.println("New Status: " + newStatus);
        
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        System.out.println("User email: " + email);
        
        User user = userRepository.findByEmail(email).orElseThrow();
        System.out.println("User role: " + user.getRole());
        
        Order order = orderRepository.findById(id).orElseThrow();
        String role = user.getRole();
        String currentStatus = order.getStatut();
        System.out.println("Current status: " + currentStatus);
        System.out.println("Requested status: " + newStatus);
        
        // Nettoyer le statut (enlever les guillemets JSON)
        String cleanNewStatus = newStatus.replaceAll("\"", "");
        System.out.println("Clean new status: " + cleanNewStatus);
        
        // Contrôle des transitions
        boolean transitionAllowed = false;
        
        if (currentStatus.equals("EN_ATTENTE") && cleanNewStatus.equals("EN_PREPARATION") && (role.equals("CUISINE") || role.equals("ADMIN"))) {
            System.out.println("Transition EN_ATTENTE -> EN_PREPARATION autorisée pour CUISINE/ADMIN");
            order.setStatut("EN_PREPARATION");
            try {
                deliveryService.createDeliveryForOrder(order.getId());
                System.out.println("Livraison créée automatiquement pour la commande " + order.getId());
            } catch (Exception e) {
                System.out.println("Erreur lors de la création de la livraison: " + e.getMessage());
            }
            transitionAllowed = true;
        } else if (currentStatus.equals("EN_ATTENTE") && cleanNewStatus.equals("EN_LIVRAISON") && (role.equals("LIVREUR") || role.equals("ADMIN"))) {
            System.out.println("Transition EN_ATTENTE -> EN_LIVRAISON autorisée pour LIVREUR/ADMIN");
            order.setStatut("EN_LIVRAISON");
            // Créer automatiquement une livraison
            try {
                deliveryService.createDeliveryForOrder(order.getId());
                System.out.println("Livraison créée automatiquement pour la commande " + order.getId());
            } catch (Exception e) {
                System.out.println("Erreur lors de la création de la livraison: " + e.getMessage());
            }
            transitionAllowed = true;
        } else if (currentStatus.equals("EN_PREPARATION") && cleanNewStatus.equals("EN_LIVRAISON") && (role.equals("LIVREUR") || role.equals("ADMIN"))) {
            System.out.println("Transition EN_PREPARATION -> EN_LIVRAISON autorisée pour LIVREUR/ADMIN");
            order.setStatut("EN_LIVRAISON");
            // Créer automatiquement une livraison
            try {
                deliveryService.createDeliveryForOrder(order.getId());
                System.out.println("Livraison créée automatiquement pour la commande " + order.getId());
            } catch (Exception e) {
                System.out.println("Erreur lors de la création de la livraison: " + e.getMessage());
            }
            transitionAllowed = true;
        } else if (currentStatus.equals("EN_LIVRAISON") && cleanNewStatus.equals("LIVREE") && (role.equals("LIVREUR") || role.equals("ADMIN"))) {
            System.out.println("Transition EN_LIVRAISON -> LIVREE autorisée pour LIVREUR/ADMIN");
            order.setStatut("LIVREE");
            transitionAllowed = true;
        } else {
            System.out.println("Transition NON autorisée:");
            System.out.println("- Current: " + currentStatus);
            System.out.println("- Requested: " + cleanNewStatus);
            System.out.println("- Role: " + role);
            return ResponseEntity.status(403).body("Transition non autorisée ou rôle incorrect");
        }
        
        if (transitionAllowed) {
            orderRepository.save(order);
            System.out.println("Order status updated successfully to: " + order.getStatut());
            return ResponseEntity.ok(order);
        }
        
        return ResponseEntity.status(403).body("Transition non autorisée");
    }

    @PostMapping("/rating")
    public ResponseEntity<Map<String, String>> rateOrder(@RequestBody Map<String, Object> ratingRequest, @AuthenticationPrincipal UserDetails userDetails) {
        Long orderId = Long.valueOf(ratingRequest.get("orderId").toString());
        Integer rating = Integer.valueOf(ratingRequest.get("rating").toString());
        String comment = (String) ratingRequest.get("comment");
        
        Order order = orderRepository.findById(orderId).orElseThrow();
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        
        // Vérifier que l'utilisateur est bien le propriétaire de la commande
        if (!order.getUser().getId().equals(user.getId())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Vous ne pouvez noter que vos propres commandes"));
        }
        
        // Ici on pourrait sauvegarder la note dans une table séparée
        // Pour l'instant, on retourne juste un succès
        return ResponseEntity.ok(Map.of("message", "Note enregistrée avec succès"));
    }

    @GetMapping("/{orderId}/status")
    public ResponseEntity<?> getOrderStatus(@PathVariable Long orderId, @AuthenticationPrincipal UserDetails userDetails) {
        Order order = orderRepository.findById(orderId).orElseThrow();
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        if (!order.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403).body("Accès refusé");
        }
        // Inclure le statut et la position du livreur si existant
        String statut = order.getStatut();
        Double lat = null;
        Double lng = null;
        if (order.getDelivery() != null && order.getDelivery().getDriver() != null) {
            Address deliveryAddress = order.getAddress();
            if (deliveryAddress != null) {
                lat = deliveryAddress.getLatitude();
                lng = deliveryAddress.getLongitude();
            }
        }
        return ResponseEntity.ok(Map.of(
            "statut", statut,
            "latitude", lat,
            "longitude", lng
        ));
    }

    @PostMapping("/{orderId}/reorder")
    public ResponseEntity<Order> reorder(@PathVariable Long orderId, @AuthenticationPrincipal UserDetails userDetails) {
        Order oldOrder = orderRepository.findById(orderId).orElseThrow();
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        if (!oldOrder.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403).build();
        }
        Order newOrder = new Order();
        newOrder.setUser(user);
        newOrder.setAddress(oldOrder.getAddress());
        newOrder.setStatut("EN_ATTENTE");
        newOrder.setCreatedAt(LocalDateTime.now());
        newOrder.setScheduledTime(null);
        List<OrderItem> newItems = new ArrayList<>();
        double total = 0.0;
        for (OrderItem oldItem : oldOrder.getItems()) {
            OrderItem newItem = new OrderItem();
            newItem.setOrder(newOrder);
            newItem.setMenuItem(oldItem.getMenuItem());
            newItem.setQuantite(oldItem.getQuantite());
            newItem.setOptionsJson(oldItem.getOptionsJson());
            newItems.add(newItem);
            total += oldItem.getMenuItem().getPrix() * oldItem.getQuantite();
        }
        newOrder.setItems(newItems);
        newOrder.setPrixTotal(total);
        orderRepository.save(newOrder);
        webSocketService.notifyNewOrder(newOrder);
        webSocketService.notifyOrderUpdate(newOrder);
        return ResponseEntity.ok(newOrder);
    }
} 