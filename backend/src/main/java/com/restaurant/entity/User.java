package com.restaurant.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;

@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nom;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false)
    private String role; // CLIENT, CUISINE, LIVREUR, ADMIN

    private String adresse;

    // Si tu as une relation avec les commandes, ajoute :
    // @OneToMany(mappedBy = "user")
    // @JsonBackReference
    // private List<Order> orders;

    // Constructeurs
    public User() {}

    public User(String nom, String email, String password, String role, String adresse) {
        this.nom = nom;
        this.email = email;
        this.password = password;
        this.role = role;
        this.adresse = adresse;
    }

    // Getters et Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getAdresse() { return adresse; }
    public void setAdresse(String adresse) { this.adresse = adresse; }

    // Builder pattern
    public static UserBuilder builder() {
        return new UserBuilder();
    }

    public static class UserBuilder {
        private String nom;
        private String email;
        private String password;
        private String role;
        private String adresse;

        public UserBuilder nom(String nom) { this.nom = nom; return this; }
        public UserBuilder email(String email) { this.email = email; return this; }
        public UserBuilder password(String password) { this.password = password; return this; }
        public UserBuilder role(String role) { this.role = role; return this; }
        public UserBuilder adresse(String adresse) { this.adresse = adresse; return this; }

        public User build() {
            return new User(nom, email, password, role, adresse);
        }
    }
} 