package com.docuflow.document_service.service;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "workflow-service", url = "${workflow.service.url}")
public interface WorkflowClient {

    @PostMapping("/workflow/document/{documentId}/auto-create")
    void createWorkflowForDocument(
            @PathVariable("documentId") Long documentId,
            @RequestParam("documentStatus") String documentStatus,
            @RequestHeader("Authorization") String token);
}