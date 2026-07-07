package com.docuflow.workflow_service.service;

import com.docuflow.workflow_service.dto.DocumentResponse;
import com.docuflow.workflow_service.dto.WorkflowResponse;
import com.docuflow.workflow_service.model.Workflow;
import com.docuflow.workflow_service.model.WorkflowStatus;
import com.docuflow.workflow_service.repository.WorkflowRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class WorkflowService {

    private final WorkflowRepository workflowRepository;
    private final KafkaProducerService kafkaProducerService;
    private final DocumentClient documentClient;

    /**
     * Créer un workflow pour un document (appelé par Document Service)
     */
    public WorkflowResponse createWorkflow(Long documentId, String documentStatus, String authorization) {
        Workflow workflow = buildWorkflow(documentId, documentStatus);
        Workflow saved = workflowRepository.save(workflow);

        log.info("✅ Workflow créé pour le document {} avec statut {}", documentId, workflow.getStatus());

        return mapToResponse(saved);
    }

    /**
     * Construire un workflow (statut initial selon documentStatus)
     */
    private Workflow buildWorkflow(Long documentId, String documentStatus) {
        Workflow workflow = new Workflow();
        workflow.setDocumentId(documentId);

        if ("EN_SIGNATURE".equals(documentStatus)) {
            workflow.setStatus(WorkflowStatus.EN_SIGNATURE);
            workflow.setCurrentStep("En attente de signature");
            workflow.setNextStep("Vérification après signature");
        } else {
            workflow.setStatus(WorkflowStatus.BROUILLON);
            workflow.setCurrentStep("Création du document");
            workflow.setNextStep("En attente de signature");
        }

        workflow.setRequiredRole("GESTIONNAIRE");
        workflow.setValidationHistory("[]");
        workflow.setActive(true);
        return workflow;
    }

    /**
     * Valider une étape du workflow
     */
    public WorkflowResponse validateStep(Long documentId, String action,
                                         String userEmail, String userRole,
                                         String authorization) {

        Workflow workflow = workflowRepository.findByDocumentId(documentId)
                .orElseThrow(() -> new RuntimeException("Workflow non trouvé pour le document: " + documentId));

        boolean isAdmin = "ROLE_ADMIN".equals(userRole);
        boolean isGestionnaire = "ROLE_GESTIONNAIRE".equals(userRole);
        boolean isConsultant = "ROLE_CONSULTANT".equals(userRole);

        // ⭐ Vérifier le rôle requis du workflow
        String requiredRole = workflow.getRequiredRole();
        boolean hasRequiredRole = ("ROLE_" + requiredRole).equals(userRole);

        // ── Vérification par action ──────────────────────────────────────────
        switch (action) {
            case "SOUMETTRE":
                if (!isAdmin && !hasRequiredRole && !isConsultant) {
                    throw new RuntimeException("Accès refusé. Rôle requis: " + requiredRole);
                }
                break;

            case "SIGNER":
            case "VALIDER":
            case "REJETER":
                if (isConsultant) {
                    throw new RuntimeException("Les consultants ne peuvent pas effectuer l'action : " + action);
                }
                if (!isAdmin && !hasRequiredRole) {
                    throw new RuntimeException("Rôle insuffisant pour l'action : " + action + ". Rôle requis: " + requiredRole);
                }
                break;

            default:
                throw new RuntimeException("Action inconnue : " + action);
        }

        // ── Mise à jour du statut ─────────────────────────────────────────────
        WorkflowStatus newStatus = getNextStatus(workflow.getStatus(), action);
        workflow.setStatus(newStatus);
        workflow.setUpdatedAt(LocalDateTime.now());
        updateSteps(workflow, newStatus);

        // ── Mettre à jour le statut dans le Document Service ──────────────────
        try {
            documentClient.updateDocumentStatus(documentId, newStatus.name(), authorization);
            log.info("✅ Statut document {} mis à jour vers {}", documentId, newStatus.name());
        } catch (Exception e) {
            log.error("❌ Erreur mise à jour statut document {}: {}", documentId, e.getMessage());
        }

        // ── Ajouter à l'historique ────────────────────────────────────────────
        String historyEntry = String.format(
                "{\"action\":\"%s\",\"user\":\"%s\",\"timestamp\":\"%s\"}",
                action, userEmail, LocalDateTime.now()
        );
        String currentHistory = workflow.getValidationHistory();
        if (currentHistory == null || currentHistory.equals("[]")) {
            workflow.setValidationHistory("[" + historyEntry + "]");
        } else {
            workflow.setValidationHistory(
                    currentHistory.substring(0, currentHistory.length() - 1) + "," + historyEntry + "]"
            );
        }

        Workflow saved = workflowRepository.save(workflow);

        // ── Récupérer le document pour les notifications ──────────────────────
        DocumentResponse doc = null;
        try {
            doc = documentClient.getDocument(documentId, authorization);
        } catch (Exception e) {
            log.warn("Impossible de récupérer le document {}: {}", documentId, e.getMessage());
        }

        // ── Envoyer les événements Kafka ──────────────────────────────────────
        if (newStatus == WorkflowStatus.DISTRIBUE) {
            kafkaProducerService.sendDocumentValidated(documentId, userEmail, doc);
            log.info("📨 Kafka → document-validated pour doc {}", documentId);

        } else if (newStatus == WorkflowStatus.EN_SIGNATURE && doc != null) {
            kafkaProducerService.sendSignatureRequired(
                    documentId, workflow.getRequiredRole(), userEmail, doc
            );
            log.info("📨 Kafka → signature-required pour doc {}", documentId);
        }

        log.info("📝 Document {}: {} -> {}", documentId, workflow.getStatus(), newStatus);

        return mapToResponse(saved);
    }

    /**
     * Récupérer le workflow d'un document
     */
    public WorkflowResponse getWorkflowByDocumentId(Long documentId) {
        Workflow workflow = workflowRepository.findByDocumentId(documentId)
                .orElseThrow(() -> new RuntimeException("Workflow non trouvé pour le document: " + documentId));
        return mapToResponse(workflow);
    }

    /**
     * Récupérer tous les workflows par statut
     */
    public List<WorkflowResponse> getWorkflowsByStatus(String status) {
        WorkflowStatus workflowStatus = WorkflowStatus.valueOf(status);
        return workflowRepository.findByStatus(workflowStatus)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    private WorkflowStatus getNextStatus(WorkflowStatus current, String action) {
        switch (current) {
            case BROUILLON:
                if ("SOUMETTRE".equals(action)) return WorkflowStatus.EN_SIGNATURE;
                break;
            case EN_SIGNATURE:
                if ("SIGNER".equals(action)) return WorkflowStatus.VERIFIE;
                if ("REJETER".equals(action)) return WorkflowStatus.BROUILLON;
                break;
            case VERIFIE:
                if ("VALIDER".equals(action)) return WorkflowStatus.DISTRIBUE;
                if ("REJETER".equals(action)) return WorkflowStatus.BROUILLON;
                break;
            default:
                break;
        }
        throw new RuntimeException("Action '" + action + "' non valide pour le statut: " + current);
    }

    private void updateSteps(Workflow workflow, WorkflowStatus newStatus) {
        switch (newStatus) {
            case BROUILLON:
                workflow.setCurrentStep("Document en cours de rédaction");
                workflow.setNextStep("Soumettre pour signature");
                break;
            case EN_SIGNATURE:
                workflow.setCurrentStep("En attente de signature");
                workflow.setNextStep("Vérification après signature");
                break;
            case VERIFIE:
                workflow.setCurrentStep("Vérification en cours");
                workflow.setNextStep("Validation finale");
                break;
            case DISTRIBUE:
                workflow.setCurrentStep("Document distribué");
                workflow.setNextStep("Terminé");
                break;
        }
    }

    private WorkflowResponse mapToResponse(Workflow workflow) {
        return WorkflowResponse.builder()
                .id(workflow.getId())
                .documentId(workflow.getDocumentId())
                .status(workflow.getStatus().name())
                .currentStep(workflow.getCurrentStep())
                .nextStep(workflow.getNextStep())
                .validationHistory(workflow.getValidationHistory())
                .createdAt(workflow.getCreatedAt())
                .updatedAt(workflow.getUpdatedAt())
                .build();
    }

    /**
     * Récupérer le token JWT depuis le SecurityContext
     */
    private String getCurrentToken() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication != null && authentication.getCredentials() != null) {
                String token = authentication.getCredentials().toString();
                if (!token.startsWith("Bearer ")) {
                    return "Bearer " + token;
                }
                return token;
            }
            log.warn("Aucun token trouvé dans le SecurityContext");
            return null;
        } catch (Exception e) {
            log.error("Erreur lors de la récupération du token: {}", e.getMessage());
            return null;
        }
    }
}