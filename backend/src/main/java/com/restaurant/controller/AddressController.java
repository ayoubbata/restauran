package com.restaurant.controller;

import com.restaurant.entity.Address;
import com.restaurant.entity.User;
import com.restaurant.repository.AddressRepository;
import com.restaurant.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/user/addresses")
public class AddressController {
    @Autowired
    private AddressRepository addressRepository;
    @Autowired
    private UserRepository userRepository;

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        return userRepository.findByEmail(email).orElseThrow();
    }

    @GetMapping
    public List<Address> getAddresses() {
        User user = getCurrentUser();
        return addressRepository.findByUser(user);
    }

    @PostMapping
    public Address addAddress(@RequestBody Address address) {
        User user = getCurrentUser();
        address.setUser(user);
        return addressRepository.save(address);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteAddress(@PathVariable Long id) {
        User user = getCurrentUser();
        Address address = addressRepository.findById(id).orElse(null);
        if (address == null || !address.getUser().getId().equals(user.getId())) {
            return ResponseEntity.notFound().build();
        }
        addressRepository.delete(address);
        return ResponseEntity.ok().build();
    }
} 