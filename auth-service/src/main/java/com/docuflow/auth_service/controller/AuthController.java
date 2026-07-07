package com.docuflow.auth_service.controller;

import com.docuflow.auth_service.dto.AuthResponse;
import com.docuflow.auth_service.dto.LoginRequest;
import com.docuflow.auth_service.dto.RegisterRequest;
import com.docuflow.auth_service.service.AuthService;
import com.docuflow.auth_service.service.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final JwtService jwtService;


    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @GetMapping("/validate")
    public ResponseEntity<Map<String, Object>> validateToken(
            @RequestHeader("Authorization") String authHeader) {
        try {
            String token = authHeader.substring(7);
            if (jwtService.validateToken(token)) {
                String email   = jwtService.extractEmail(token);
                String role    = jwtService.extractRole(token);
                String service = jwtService.extractService(token);

                return ResponseEntity.ok(Map.of(
                        "valid",   true,
                        "email",   email,
                        "role",    role,
                        "service", service != null ? service : ""
                ));
            }
            return ResponseEntity.status(401).body(Map.of("valid", false));
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("valid", false));
        }
    }
}