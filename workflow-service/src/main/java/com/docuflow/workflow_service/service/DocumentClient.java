package com.docuflow.workflow_service.service;

import com.docuflow.workflow_service.dto.DocumentResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "document-service", url = "${document.service.url}")
public interface DocumentClient {

    // ✅ Retourne DocumentResponse au lieu de String
    @GetMapping("/documents/{id}")
    DocumentResponse getDocument(@PathVariable("id") Long id,
                                 @RequestHeader("Authorization") String token);

    @PatchMapping("/documents/{id}/status")
    void updateDocumentStatus(@PathVariable("id") Long id,
                              @RequestParam("status") String status,
                              @RequestHeader("Authorization") String token);
}