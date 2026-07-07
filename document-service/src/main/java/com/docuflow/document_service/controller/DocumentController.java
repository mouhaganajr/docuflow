package com.docuflow.document_service.controller;

import com.docuflow.document_service.dto.DocumentRequest;
import com.docuflow.document_service.dto.DocumentResponse;
import com.docuflow.document_service.dto.SearchRequest;
import com.docuflow.document_service.model.Document;
import com.docuflow.document_service.service.DocumentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/documents")
@RequiredArgsConstructor
public class DocumentController {

    private final DocumentService documentService;

    // ── Utilitaires ───────────────────────────────────────────────────────

    private String getUserRole() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return "";
        return auth.getAuthorities().stream()
                .findFirst()
                .map(a -> a.getAuthority().replace("ROLE_", ""))
                .orElse("");
    }

    @SuppressWarnings("unchecked")
    private String getUserService() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getDetails() instanceof Map) {
            Map<String, String> details = (Map<String, String>) auth.getDetails();
            return details.getOrDefault("service", "");
        }
        return "";
    }

    private String extractEmail(Object principal) {
        if (principal instanceof UserDetails ud) return ud.getUsername();
        if (principal instanceof String s)       return s;
        return "";
    }

    // ── Créer un document ─────────────────────────────────────────────────
    @PostMapping
    public ResponseEntity<DocumentResponse> createDocument(
            @Valid @RequestBody DocumentRequest request,
            @AuthenticationPrincipal Object principal) {

        String userEmail = extractEmail(principal);
        String userRole  = getUserRole();
        String service   = getUserService();

        // CONSULTANT ne peut créer que des ENTRANTS
        if ("CONSULTANT".equals(userRole) && "SORTANT".equals(request.getType())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        // Forcer le service du créateur
        request.setService(service);

        DocumentResponse response = documentService.createDocument(request, userEmail);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    // ── Récupérer tous les documents ──────────────────────────────────────
    @GetMapping
    public ResponseEntity<Page<DocumentResponse>> getAllDocuments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        String role    = getUserRole();
        String service = getUserService();

        // ADMIN → voit tout
        if ("ADMIN".equals(role)) {
            return ResponseEntity.ok(documentService.getAllDocuments(page, size));
        }

        // GESTIONNAIRE et CONSULTANT → filtrés par service
        return ResponseEntity.ok(documentService.getDocumentsByService(service, page, size));
    }

    // ── Mes documents ─────────────────────────────────────────────────────
    @GetMapping("/me")
    public ResponseEntity<Page<DocumentResponse>> getMyDocuments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @AuthenticationPrincipal Object principal) {

        String userEmail = extractEmail(principal);
        String role      = getUserRole();
        String service   = getUserService();

        // ADMIN → voit tout
        if ("ADMIN".equals(role)) {
            return ResponseEntity.ok(documentService.getAllDocuments(page, size));
        }

        // GESTIONNAIRE → voit tout son service
        if ("GESTIONNAIRE".equals(role)) {
            return ResponseEntity.ok(documentService.getDocumentsByService(service, page, size));
        }

        // CONSULTANT → voit seulement ses propres documents
        return ResponseEntity.ok(documentService.getMyDocuments(userEmail, page, size));
    }

    // ── Par service ───────────────────────────────────────────────────────
    @GetMapping("/service/{service}")
    public ResponseEntity<Page<DocumentResponse>> getDocumentsByService(
            @PathVariable String service,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        String role        = getUserRole();
        String userService = getUserService();

        // GESTIONNAIRE et CONSULTANT ne peuvent voir que leur propre service
        if (!"ADMIN".equals(role) && !service.equals(userService)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        return ResponseEntity.ok(documentService.getDocumentsByService(service, page, size));
    }

    // ── Par type ──────────────────────────────────────────────────────────
    @GetMapping("/type/{type}")
    public ResponseEntity<Page<DocumentResponse>> getDocumentsByType(
            @PathVariable String type,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @AuthenticationPrincipal Object principal) {

        String userEmail = extractEmail(principal);
        String role      = getUserRole();
        String service   = getUserService();

        return ResponseEntity.ok(
                documentService.getDocumentsByType(type, userEmail, service, role, page, size)
        );
    }

    // ── Récupérer un document par id ──────────────────────────────────────
    @GetMapping("/{id}")
    public ResponseEntity<DocumentResponse> getDocument(@PathVariable Long id) {
        return ResponseEntity.ok(documentService.getDocument(id));
    }

    // ── Modifier ──────────────────────────────────────────────────────────
    @PutMapping("/{id}")
    public ResponseEntity<DocumentResponse> updateDocument(
            @PathVariable Long id,
            @Valid @RequestBody DocumentRequest request,
            @AuthenticationPrincipal Object principal) {

        String userEmail = extractEmail(principal);
        return ResponseEntity.ok(documentService.updateDocument(id, request, userEmail));
    }

    // ── Supprimer ─────────────────────────────────────────────────────────
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDocument(
            @PathVariable Long id,
            @AuthenticationPrincipal Object principal) {

        String userEmail = extractEmail(principal);
        documentService.deleteDocument(id, userEmail);
        return ResponseEntity.noContent().build();
    }

    // ── Upload avec fichier ───────────────────────────────────────────────
    @PostMapping(value = "/upload", consumes = {"multipart/form-data"})
    public ResponseEntity<DocumentResponse> uploadDocument(
            @RequestParam("file")                              MultipartFile file,
            @RequestParam("numero")                            String numero,
            @RequestParam("type")                              String type,
            @RequestParam("objet")                             String objet,
            @RequestParam(value = "contenu",           required = false) String contenu,
            @RequestParam(value = "expediteur",        required = false) String expediteur,
            @RequestParam(value = "destinataire",      required = false) String destinataire,
            @RequestParam(value = "expediteurEmail",   required = false) String expediteurEmail,
            @RequestParam(value = "destinataireEmail", required = false) String destinataireEmail,
            @RequestParam(value = "status",            required = false) String status,
            @AuthenticationPrincipal Object principal) throws Exception {

        String userEmail = extractEmail(principal);
        String service   = getUserService();

        DocumentRequest request = new DocumentRequest();
        request.setNumero(numero);
        request.setType(type);
        request.setObjet(objet);
        request.setContenu(contenu);
        request.setExpediteur(expediteur);
        request.setDestinataire(destinataire);
        request.setExpediteurEmail(expediteurEmail);
        request.setDestinataireEmail(destinataireEmail);
        request.setStatus(status);
        request.setService(service); // ✅ forcer le service

        DocumentResponse response = documentService.uploadDocumentWithFile(request, file, userEmail);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    // ── Télécharger ───────────────────────────────────────────────────────
    @GetMapping("/{id}/download")
    public ResponseEntity<byte[]> downloadFile(@PathVariable Long id) throws Exception {
        InputStream fileStream = documentService.downloadFile(id);
        Document doc = documentService.getDocumentEntity(id);
        byte[] bytes = fileStream.readAllBytes();
        return ResponseEntity.ok()
                .header("Content-Type", doc.getFileType())
                .header("Content-Disposition", "attachment; filename=\"" + doc.getFileName() + "\"")
                .body(bytes);
    }

    // ── Recherche ─────────────────────────────────────────────────────────
    @PostMapping("/search")
    public ResponseEntity<Page<DocumentResponse>> search(
            @RequestBody SearchRequest searchRequest) {
        return ResponseEntity.ok(documentService.searchDocuments(
                searchRequest.getKeyword(),
                searchRequest.getPage(),
                searchRequest.getSize()));
    }

    // ── Recherche full text ───────────────────────────────────────────────
    @GetMapping("/search/fulltext")
    public ResponseEntity<Page<DocumentResponse>> fullTextSearch(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(documentService.fullTextSearch(keyword, page, size));
    }

    // ── Mettre à jour le statut ───────────────────────────────────────────
    @PatchMapping("/{id}/status")
    public ResponseEntity<DocumentResponse> updateDocumentStatus(
            @PathVariable Long id,
            @RequestParam String status) {
        return ResponseEntity.ok(documentService.updateStatus(id, status));
    }


}