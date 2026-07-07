package com.docuflow.workflow_service.model;

import com.docuflow.workflow_service.model.WorkflowStatus;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "workflows")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Workflow {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private Long documentId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private WorkflowStatus status = WorkflowStatus.BROUILLON;

    private String currentStep;      // Étape actuelle
    private String nextStep;          // Prochaine étape
    private String requiredRole;      // Rôle requis pour valider (ADMIN, GESTIONNAIRE)

    @Column(length = 1000)
    private String validationHistory; // Historique JSON des validations

    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt = LocalDateTime.now();

    private boolean isActive = true;
}