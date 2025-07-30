package com.restaurant.repository;

import com.restaurant.entity.Order;
import com.restaurant.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUser(User user);
    List<Order> findByStatut(String statut);
    Optional<Order> findFirstByStatutInOrderByCreatedAtDesc(List<String> statuts);
} 