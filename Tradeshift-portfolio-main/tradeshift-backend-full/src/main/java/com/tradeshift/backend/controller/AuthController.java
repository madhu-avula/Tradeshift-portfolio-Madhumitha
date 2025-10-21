package com.tradeshift.backend.controller;

import com.tradeshift.backend.model.Role;
import com.tradeshift.backend.model.User;
import com.tradeshift.backend.repository.RoleRepository;
import com.tradeshift.backend.repository.UserRepository;
import com.tradeshift.backend.security.JwtUtil;
import com.tradeshift.backend.service.AssetDTO;
import com.tradeshift.backend.service.PortfolioDTO;
import com.tradeshift.backend.service.TransactionDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.awt.print.Printable;
import java.security.Principal;
import java.util.*;
import java.util.stream.Collectors;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;

    public AuthController(UserRepository userRepository, RoleRepository roleRepository,
                          PasswordEncoder passwordEncoder, AuthenticationManager authenticationManager,
                          JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
    }

    // ---------------- REGISTER ----------------
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, Object> payload) {
        String username = (String) payload.get("username");
        String password = (String) payload.get("password");

        String roleFromFrontend = (String) payload.get("role"); // single role from frontend

        if (userRepository.findByUsername(username).isPresent()) {
            return ResponseEntity.badRequest().body("Error: Username is already taken!");
        }

        User user = new User();
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(password));

        Set<Role> roles = new HashSet<>();
        if (roleFromFrontend == null || roleFromFrontend.isEmpty()) {
            // fallback to default role
            Role userRole = roleRepository.findByName("ROLE_USER")
                    .orElseThrow(() -> new RuntimeException("Default role not found"));
            roles.add(userRole);
        } else {
            Role roleEntity = roleRepository.findByName(roleFromFrontend)
                    .orElseThrow(() -> new RuntimeException("Role not found: " + roleFromFrontend));
            roles.add(roleEntity);
        }
        user.setRoles(roles);

        userRepository.save(user);
        return ResponseEntity.ok("User registered successfully!");
    }

    // ---------------- LOGIN ----------------
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> payload) {
        String username = payload.get("username");
        String password = payload.get("password");

        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(username, password)
            );

            String token = jwtUtil.generateToken(username);

            Map<String, Object> response = new HashMap<>();
            response.put("username", username);
            response.put("token", token);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return ResponseEntity.status(401).body("Invalid credentials");
        }
    }



    
    
    
    
    @Transactional
    @GetMapping("/me")
    public ResponseEntity<?> getMe(Authentication authentication, Principal principal) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).build();
        }

        User user = userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        
        List<TransactionDTO> transactionDTOs = Optional.ofNullable(user.getTransactions())
                .orElse(Collections.emptySet())
                .stream()
                .map(tx -> new TransactionDTO(
                        tx.getId(),
                        tx.getSymbol(),
                        tx.getQuantity(),
                        tx.getPrice(),
                        tx.getType(),
                        tx.getDate(),
                        tx.getStatus()
                ))
                .collect(Collectors.toList());

        Map<String, Object> response = new HashMap<>();
        response.put("username", user.getUsername());
        response.put("roles", user.getRoles());
        response.put("transactions", transactionDTOs);

        
        System.out.println("Current User: " + principal.getName());

        return ResponseEntity.ok(response);
    }

}