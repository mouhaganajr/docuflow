package com.docuflow.document_service.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DocumentResponse {
    private Long id;
    private String numero;
    private String type;
    private String objet;
    private String contenu;
    private String expediteur;
    private String destinataire;

    // ✅ Nouveaux champs email
    private String expediteurEmail;
    private String destinataireEmail;

    private LocalDateTime dateDocument;
    private LocalDateTime createdAt;
    private String status;
    private String createdBy;
    private String fileName;
    private String service;
}