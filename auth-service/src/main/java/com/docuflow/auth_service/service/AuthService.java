package com.docuflow.auth_service.service;

import com.docuflow.auth_service.dto.AuthResponse;
import com.docuflow.auth_service.dto.LoginRequest;
import com.docuflow.auth_service.dto.RegisterRequest;
import com.docuflow.auth_service.model.Role;
import com.docuflow.auth_service.model.User;
import com.docuflow.auth_service.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email déjà utilisé");
        }

        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setFullName(request.getFullName());
        user.setService(request.getService());

        // Si c'est le premier utilisateur, on le met ADMIN
        if (userRepository.count() == 0) {
            user.setRole(Role.ADMIN);
        } else {
            user.setRole(Role.CONSULTANT);  // Par défaut
        }

        userRepository.save(user);

        String token = jwtService.generateToken(user.getEmail(), user.getRole().name(),user.getService());
        return new AuthResponse(token, user.getEmail(), user.getFullName(), user.getRole().name(), user.getService());    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Email ou mot de passe incorrect"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Email ou mot de passe incorrect");
        }

        if (!user.isActive()) {
            throw new RuntimeException("Compte désactivé. Contactez l'administrateur.");
        }

        String token = jwtService.generateToken(user.getEmail(), user.getRole().name(), user.getService());
        return new AuthResponse(token, user.getEmail(), user.getFullName(), user.getRole().name(), user.getService());
    }

    public AuthResponse createUser(RegisterRequest request, String creatorRole) {
        // Seul ADMIN peut créer des utilisateurs
        if (!"ADMIN".equals(creatorRole)) {
            throw new RuntimeException("Accès refusé");
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email déjà utilisé");
        }

        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setFullName(request.getFullName());
        user.setService(request.getService());
        // Le rôle est défini par l'ADMIN (GESTIONNAIRE ou CONSULTANT)
        user.setRole(Role.valueOf(request.getRole()));

        userRepository.save(user);

        return new AuthResponse(
                null, // pas de token pour la création par ADMIN
                user.getEmail(),
                user.getFullName(),
                user.getRole().name(),
                user.getService()
        );
    }
}