package com.docuflow.notification_service.dto;

import lombok.Data;

@Data
public class DocumentEvent {
    private String type;
    private Long documentId;
    private String validatedBy;
    private String requiredFrom;
    private Long timestamp;

    // ✅ Nouveaux champs
    private String documentType;       // ENTRANT ou SORTANT
    private String objet;              // objet du document
    private String numero;             // numéro du document
    private String destinataire;       // nom du destinataire
    private String destinataireEmail;  // email du destinataire externe
    private String expediteur;         // nom de l'expéditeur
    private String expediteurEmail;    // email de l'expéditeur externe
    private String service;

}