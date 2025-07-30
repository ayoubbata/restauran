package com.restaurant.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "order_items")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id")
    @JsonBackReference
    private Order order;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "menu_item_id")
    private MenuItem menuItem;

    private Integer quantite;
    private String optionsJson;

    public void setOrder(Order order) { this.order = order; }
    public Order getOrder() { return order; }
    public void setMenuItem(MenuItem menuItem) { this.menuItem = menuItem; }
    public MenuItem getMenuItem() { return menuItem; }
    public void setQuantite(Integer quantite) { this.quantite = quantite; }
    public Integer getQuantite() { return quantite; }
    public void setOptionsJson(String optionsJson) { this.optionsJson = optionsJson; }
    public String getOptionsJson() { return optionsJson; }
} 