package com.docuflow.document_service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class DocumentRequest {
    @NotBlank
    private String numero;

    @NotNull
    private String type;

    @NotBlank
    private String objet;

    private String contenu;
    private String expediteur;
    private String destinataire;

    // ✅ Nouveaux champs email
    private String expediteurEmail;
    private String destinataireEmail;

    private LocalDateTime dateDocument;
    private String status;
    private String service;
}