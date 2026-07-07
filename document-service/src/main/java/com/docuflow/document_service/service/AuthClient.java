package com.docuflow.document_service.service;

import com.docuflow.document_service.dto.ValidateTokenResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;

@FeignClient(name = "auth-service", url = "${auth.service.url}")
public interface AuthClient {

    @GetMapping("/auth/validate")
    ValidateTokenResponse validateToken(@RequestHeader("Authorization") String token);
}