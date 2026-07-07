package com.docuflow.document_service.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "documents")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Document {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String numero;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DocumentType type;

    @Column(nullable = false)
    private String objet;

    @Column(length = 5000)
    private String contenu;

    private String expediteur;
    private String destinataire;

    // ✅ Nouveaux champs email
    @Column(name = "expediteur_email")
    private String expediteurEmail;      // email de l'expéditeur externe

    @Column(name = "destinataire_email")
    private String destinataireEmail;    // email du destinataire externe

    @Column(name = "date_document")
    private LocalDateTime dateDocument;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "service")
    private String service;

    private String status;

    @Column(name = "created_by")
    private String createdBy;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    private String fileName;
    private String fileType;
    private Long fileSize;
}