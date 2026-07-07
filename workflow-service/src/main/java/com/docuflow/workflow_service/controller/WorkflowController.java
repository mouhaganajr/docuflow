package com.docuflow.workflow_service.controller;

import com.docuflow.workflow_service.dto.ValidateRequest;
import com.docuflow.workflow_service.dto.WorkflowResponse;
import com.docuflow.workflow_service.model.Workflow;
import com.docuflow.workflow_service.service.WorkflowService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/workflow")
@RequiredArgsConstructor
public class WorkflowController {

    private final WorkflowService workflowService;

    /**
     * Créer un workflow (depuis le frontend ou autre service)
     * Par défaut : statut BROUILLON
     */
    @PostMapping("/create/{documentId}")
    public ResponseEntity<WorkflowResponse> createWorkflow(
            @PathVariable Long documentId,
            @RequestHeader("Authorization") String authorization) {

        WorkflowResponse response = workflowService.createWorkflow(documentId, "BROUILLON", authorization);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /**
     * Création automatique depuis le Document Service
     * Reçoit le statut du document (BROUILLON ou EN_SIGNATURE)
     */
    @PostMapping("/document/{documentId}/auto-create")
    public ResponseEntity<WorkflowResponse> createWorkflowForDocument(
            @PathVariable Long documentId,
            @RequestParam String documentStatus,
            @RequestHeader("Authorization") String authorization) {

        log.info("📥 Auto-création workflow pour document {} avec statut {}", documentId, documentStatus);
        WorkflowResponse response = workflowService.createWorkflow(documentId, documentStatus, authorization);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /**
     * Valider une étape du workflow
     */
    @PostMapping("/validate")
    public ResponseEntity<WorkflowResponse> validateStep(
            @RequestBody ValidateRequest request,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestHeader("Authorization") String authorization) {

        String userEmail = userDetails.getUsername();
        String userRole = userDetails.getAuthorities().iterator().next().getAuthority();

        log.info("📝 Validation: document={}, action={}, user={}, role={}",
                request.getDocumentId(), request.getAction(), userEmail, userRole);

        WorkflowResponse response = workflowService.validateStep(
                request.getDocumentId(),
                request.getAction(),
                userEmail,
                userRole,
                authorization
        );
        return ResponseEntity.ok(response);
    }

    /**
     * Obtenir le workflow d'un document
     */
    @GetMapping("/document/{documentId}")
    public ResponseEntity<WorkflowResponse> getWorkflowByDocumentId(
            @PathVariable Long documentId) {

        return ResponseEntity.ok(workflowService.getWorkflowByDocumentId(documentId));
    }

    /**
     * Obtenir tous les workflows par statut
     */
    @GetMapping("/status/{status}")
    public ResponseEntity<List<WorkflowResponse>> getWorkflowsByStatus(
            @PathVariable String status) {

        return ResponseEntity.ok(workflowService.getWorkflowsByStatus(status));
    }
}