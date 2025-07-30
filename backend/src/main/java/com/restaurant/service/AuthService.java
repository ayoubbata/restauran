package com.restaurant.service;

import com.restaurant.dto.RegisterRequest;
import com.restaurant.dto.LoginRequest;
import com.restaurant.dto.AuthResponse;
import com.restaurant.entity.User;
import com.restaurant.repository.UserRepository;
import com.restaurant.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private JwtTokenProvider jwtTokenProvider;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("Un utilisateur avec cet email existe déjà.");
        }
        User user = User.builder()
                .nom(request.getNom())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role("CLIENT")
                .adresse(request.getAdresse())
                .build();
        userRepository.save(user);
        String token = jwtTokenProvider.generateToken(user.getEmail(), user.getRole());
        return new AuthResponse(token, user.getNom(), user.getEmail(), user.getRole());
    }

    public AuthResponse login(LoginRequest request) {
        try {
            System.out.println("=== DEBUG LOGIN ===");
            System.out.println("Email reçu: " + request.getEmail());
            System.out.println("Password reçu: " + request.getPassword());
            
            User user = userRepository.findByEmail(request.getEmail())
                    .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé."));
            
            System.out.println("Utilisateur trouvé: " + user.getEmail());
            System.out.println("Hash en base: " + user.getPassword());
            
            boolean matches = passwordEncoder.matches(request.getPassword(), user.getPassword());
            System.out.println("Password match: " + matches);
            
            if (!matches) {
                throw new RuntimeException("Mot de passe incorrect.");
            }
            
            System.out.println("Génération du token...");
            String token = jwtTokenProvider.generateToken(user.getEmail(), user.getRole());
            System.out.println("Token généré: " + token);
            
            System.out.println("Création de la réponse...");
            AuthResponse response = new AuthResponse(token, user.getNom(), user.getEmail(), user.getRole());
            System.out.println("Response créée: " + response);
            System.out.println("Retour de la réponse...");
            return response;
        } catch (Exception e) {
            System.out.println("EXCEPTION CAPTURÉE: " + e.getClass().getSimpleName() + " - " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }
} 