package com.docuflow.document_service.service;

import com.docuflow.document_service.dto.DocumentRequest;
import com.docuflow.document_service.dto.DocumentResponse;
import com.docuflow.document_service.model.Document;
import com.docuflow.document_service.model.DocumentType;
import com.docuflow.document_service.repository.DocumentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
public class DocumentService {

    private final DocumentRepository documentRepository;
    private final MinioService minioService;
    private final AuditService auditService;
    private final WorkflowClient workflowClient;
    private final KafkaProducerService kafkaProducerService;

    // ── Créer ─────────────────────────────────────────────────────────────


    public DocumentResponse createDocument(DocumentRequest request, String userEmail) {
        Document document = new Document();
        document.setNumero(request.getNumero());
        document.setType(DocumentType.valueOf(request.getType()));
        document.setObjet(request.getObjet());
        document.setContenu(request.getContenu());
        document.setExpediteur(request.getExpediteur());
        document.setDestinataire(request.getDestinataire());
        document.setExpediteurEmail(request.getExpediteurEmail());
        document.setDestinataireEmail(request.getDestinataireEmail());
        document.setDateDocument(request.getDateDocument() != null
                ? request.getDateDocument() : LocalDateTime.now());
        document.setStatus(request.getStatus() != null ? request.getStatus() : "BROUILLON");
        document.setCreatedBy(userEmail);
        document.setService(request.getService());

        Document saved = documentRepository.save(document);

        auditService.log(userEmail, "CREATE", "DOCUMENT", saved.getId(),
                "Création du document " + saved.getNumero());

        // ✅ Créer automatiquement le workflow
        createWorkflowAutomatically(saved.getId(), saved.getStatus(), saved);

        return mapToResponse(saved);
    }

    // ── Lire ──────────────────────────────────────────────────────────────
    public DocumentResponse getDocument(Long id) {
        return mapToResponse(getDocumentEntity(id));
    }

    public Document getDocumentEntity(Long id) {
        return documentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Document non trouvé: " + id));
    }

    public Page<DocumentResponse> getAllDocuments(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return documentRepository.findAll(pageable).map(this::mapToResponse);
    }

    public Page<DocumentResponse> getMyDocuments(String userEmail, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return documentRepository.findByCreatedBy(userEmail, pageable).map(this::mapToResponse);
    }

    public Page<DocumentResponse> getDocumentsByService(String service, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return documentRepository.findByService(service, pageable).map(this::mapToResponse);
    }

    // ✅ Par type avec filtre service + rôle
    public Page<DocumentResponse> getDocumentsByType(
            String type, String userEmail, String service, String role, int page, int size) {

        Pageable pageable = PageRequest.of(page, size);
        DocumentType documentType = DocumentType.valueOf(type.toUpperCase());

        // ADMIN → voit tous les types sans filtre service
        if ("ADMIN".equals(role)) {
            return documentRepository.findByType(documentType, pageable).map(this::mapToResponse);
        }

        // GESTIONNAIRE et CONSULTANT → filtrés par service
        return documentRepository.findByTypeAndService(documentType, service, pageable)
                .map(this::mapToResponse);
    }

    // ── Modifier ──────────────────────────────────────────────────────────
    public DocumentResponse updateDocument(Long id, DocumentRequest request, String userEmail) {
        Document document = getDocumentEntity(id);
        document.setObjet(request.getObjet());
        document.setContenu(request.getContenu());
        document.setExpediteur(request.getExpediteur());
        document.setDestinataire(request.getDestinataire());
        document.setExpediteurEmail(request.getExpediteurEmail());
        document.setDestinataireEmail(request.getDestinataireEmail());
        document.setStatus(request.getStatus());
        document.setUpdatedAt(LocalDateTime.now());

        Document updated = documentRepository.save(document);

        auditService.log(userEmail, "UPDATE", "DOCUMENT", id,
                "Modification du document " + document.getNumero());

        return mapToResponse(updated);
    }

    // ── Supprimer ─────────────────────────────────────────────────────────
    public void deleteDocument(Long id, String userEmail) {
        Document document = getDocumentEntity(id);

        if (document.getFileName() != null) {
            try {
                minioService.deleteFile(document.getFileName());
                log.info("Fichier supprimé de MinIO: {}", document.getFileName());
            } catch (Exception e) {
                log.error("Erreur suppression fichier MinIO: {}", e.getMessage());
            }
        }

        documentRepository.deleteById(id);

        auditService.log(userEmail, "DELETE", "DOCUMENT", id,
                "Suppression du document " + document.getNumero());
    }

    // ── Statut ────────────────────────────────────────────────────────────
    public DocumentResponse updateStatus(Long id, String status) {
        Document document = getDocumentEntity(id);
        document.setStatus(status);
        document.setUpdatedAt(LocalDateTime.now());
        Document updated = documentRepository.save(document);
        log.info("Statut document {} → {}", id, status);
        return mapToResponse(updated);
    }

    // ── Recherche ─────────────────────────────────────────────────────────
    public Page<DocumentResponse> searchDocuments(String keyword, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return documentRepository.searchByKeyword(keyword, pageable).map(this::mapToResponse);
    }

    public Page<DocumentResponse> fullTextSearch(String keyword, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return documentRepository.fullTextSearch(keyword, pageable).map(this::mapToResponse);
    }

    // ── Upload avec fichier ───────────────────────────────────────────────
    public DocumentResponse uploadDocumentWithFile(
            DocumentRequest request, MultipartFile file, String userEmail) throws Exception {

        String fileName = minioService.uploadFile(file);
        log.info("Fichier uploadé MinIO: {}", fileName);

        Document document = new Document();
        document.setNumero(request.getNumero());
        document.setType(DocumentType.valueOf(request.getType()));
        document.setObjet(request.getObjet());
        document.setContenu(request.getContenu());
        document.setExpediteur(request.getExpediteur());
        document.setDestinataire(request.getDestinataire());
        document.setExpediteurEmail(request.getExpediteurEmail());
        document.setDestinataireEmail(request.getDestinataireEmail());
        document.setDateDocument(request.getDateDocument() != null
                ? request.getDateDocument() : LocalDateTime.now());
        document.setStatus(request.getStatus() != null ? request.getStatus() : "BROUILLON");
        document.setCreatedBy(userEmail);
        document.setService(request.getService());
        document.setFileName(fileName);
        document.setFileType(file.getContentType());
        document.setFileSize(file.getSize());

        Document saved = documentRepository.save(document);
        log.info("Document créé - ID: {}, Fichier: {}", saved.getId(), fileName);

        // ✅ Créer automatiquement le workflow
        createWorkflowAutomatically(saved.getId(), saved.getStatus(), saved);

        return mapToResponse(saved);
    }

    // ── Télécharger ───────────────────────────────────────────────────────
    public InputStream downloadFile(Long documentId) throws Exception {
        Document document = getDocumentEntity(documentId);
        if (document.getFileName() == null) {
            throw new RuntimeException("Aucun fichier associé à ce document");
        }
        return minioService.downloadFile(document.getFileName());
    }

    // ── Mapper ────────────────────────────────────────────────────────────
    private DocumentResponse mapToResponse(Document document) {
        return DocumentResponse.builder()
                .id(document.getId())
                .numero(document.getNumero())
                .type(document.getType().name())
                .objet(document.getObjet())
                .contenu(document.getContenu())
                .expediteur(document.getExpediteur())
                .destinataire(document.getDestinataire())
                .expediteurEmail(document.getExpediteurEmail())
                .destinataireEmail(document.getDestinataireEmail())
                .dateDocument(document.getDateDocument())
                .createdAt(document.getCreatedAt())
                .status(document.getStatus())
                .createdBy(document.getCreatedBy())
                .fileName(document.getFileName())
                .service(document.getService()) // ✅ service
                .build();
    }

    // ✅ Méthode helper pour créer le workflow
    private void createWorkflowAutomatically(Long documentId, String documentStatus, Document document) {
        try {
            String token = getCurrentToken();
            workflowClient.createWorkflowForDocument(documentId, documentStatus, token);
            log.info("✅ Workflow créé automatiquement pour document {} avec statut {}",
                    documentId, documentStatus);

            // ✅ Si EN_SIGNATURE, envoyer Kafka directement depuis document-service
            if ("EN_SIGNATURE".equals(documentStatus)) {
                DocumentResponse docResponse = mapToResponse(document);
                kafkaProducerService.sendSignatureRequired(
                        documentId, "GESTIONNAIRE", document.getCreatedBy(), docResponse
                );
                log.info("📨 Kafka → signature-required pour document {}", documentId);
            }
        } catch (Exception e) {
            log.error("Erreur création workflow pour document {}: {}", documentId, e.getMessage());
        }
    }

    // ✅ Récupérer le token JWT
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
            return null;
        } catch (Exception e) {
            log.error("Erreur récupération token: {}", e.getMessage());
            return null;
        }
    }


}