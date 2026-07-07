package com.docuflow.notification_service.service;

import com.docuflow.notification_service.dto.UserDto;
import com.docuflow.notification_service.dto.ValidateTokenResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;

import java.util.List;

@FeignClient(name = "auth-service", url = "${auth.service.url}")
public interface AuthClient {

    @GetMapping("/auth/validate")
    ValidateTokenResponse validateToken(@RequestHeader("Authorization") String token);

    // Appel interne, sans token requis — réservé aux microservices
    @GetMapping("/internal/users")
    List<UserDto> getAllUsersInternal();
}