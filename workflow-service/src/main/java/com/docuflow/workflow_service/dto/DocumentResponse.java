package com.docuflow.workflow_service.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class DocumentResponse {
    private Long id;
    private String numero;
    private String type;           // ENTRANT ou SORTANT
    private String objet;
    private String contenu;
    private String expediteur;
    private String expediteurEmail;
    private String destinataire;
    private String destinataireEmail;
    private LocalDateTime dateDocument;
    private LocalDateTime createdAt;
    private String status;
    private String createdBy;
    private String fileName;
}