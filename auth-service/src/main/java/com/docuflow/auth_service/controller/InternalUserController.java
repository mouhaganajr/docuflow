package com.docuflow.auth_service.controller;

import com.docuflow.auth_service.model.User;
import com.docuflow.auth_service.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Endpoints réservés aux appels INTERNES entre microservices.
 * Jamais exposés au frontend ni accessibles depuis l'extérieur du réseau Docker.
 */
@RestController
@RequestMapping("/internal/users")
public class InternalUserController {

    @Autowired
    private UserService userService;

    @GetMapping
    public ResponseEntity<List<User>> getAllUsersInternal() {
        return ResponseEntity.ok(userService.getAllUsers());
    }
}