package com.docuflow.auth_service.service;

import com.docuflow.auth_service.dto.RegisterRequest;
import com.docuflow.auth_service.model.Role;
import com.docuflow.auth_service.model.User;
import com.docuflow.auth_service.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    // ── Créer un utilisateur (ADMIN seulement) ────────────────────────────
    public User createUser(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email déjà utilisé");
        }

        // Valider le service
        List<String> validServices = List.of(
                "DIRECTION", "RESSOURCES_HUMAINES", "COMPTABILITE", "JURIDIQUE"
        );
        if (request.getService() == null || !validServices.contains(request.getService())) {
            throw new RuntimeException("Service invalide : " + request.getService());
        }

        // Valider le rôle — ADMIN ne peut créer que GESTIONNAIRE ou CONSULTANT
        Role role;
        try {
            role = Role.valueOf(request.getRole());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Rôle invalide : " + request.getRole());
        }
        if (role == Role.ADMIN) {
            throw new RuntimeException("Impossible de créer un autre ADMIN");
        }

        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setFullName(request.getFullName());
        user.setService(request.getService());
        user.setRole(role);
        user.setActive(true);

        return userRepository.save(user);
    }

    // ── Récupérer tous les utilisateurs ──────────────────────────────────
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // ── Mettre à jour le rôle ─────────────────────────────────────────────
    public User updateRole(Long id, String role) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        user.setRole(Role.valueOf(role));
        return userRepository.save(user);
    }

    // ── Activer / Désactiver ──────────────────────────────────────────────
    public User toggleActive(Long id, Boolean active) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        user.setActive(active);
        return userRepository.save(user);
    }

    // ── Supprimer ─────────────────────────────────────────────────────────
    public void deleteUser(Long id) {
        if (!userRepository.existsById(id)) {
            throw new RuntimeException("Utilisateur non trouvé");
        }
        userRepository.deleteById(id);
    }
}