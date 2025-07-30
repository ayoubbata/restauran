package com.restaurant.controller;

import com.restaurant.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@PreAuthorize("hasRole('ADMIN')")
public class DashboardController {
    @Autowired
    private OrderRepository orderRepository;

    @GetMapping("/sales")
    public ResponseEntity<Map<String, Object>> getSalesStats() {
        long totalOrders = orderRepository.count();
        double totalRevenue = orderRepository.findAll().stream().mapToDouble(o -> o.getPrixTotal()).sum();
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalOrders", totalOrders);
        stats.put("totalRevenue", totalRevenue);
        return ResponseEntity.ok(stats);
    }
} 