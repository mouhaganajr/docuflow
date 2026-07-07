package com.docuflow.workflow_service.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "signatures")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Signature {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long documentId;
    private Long workflowId;

    private String signedBy;      // Email de la personne qui a signé
    private String signatureHash; // Hash de la signature (cachet numérique)
    private LocalDateTime signedAt = LocalDateTime.now();

    private String ipAddress;
    private String userAgent;

    private String comments;
}