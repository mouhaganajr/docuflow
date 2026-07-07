package com.docuflow.workflow_service.model;

public enum WorkflowStatus {
    BROUILLON,      // État initial
    EN_SIGNATURE,   // En attente de signature
    VERIFIE,        // Signé, en cours de vérification
    DISTRIBUE       // Finalisé
}