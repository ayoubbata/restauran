package com.restaurant.dto;

public class RegisterRequest {
    private String nom;
    private String email;
    private String password;
    private String adresse;

    // Constructeurs
    public RegisterRequest() {}

    public RegisterRequest(String nom, String email, String password, String adresse) {
        this.nom = nom;
        this.email = email;
        this.password = password;
        this.adresse = adresse;
    }

    // Getters et Setters
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getAdresse() { return adresse; }
    public void setAdresse(String adresse) { this.adresse = adresse; }
} 