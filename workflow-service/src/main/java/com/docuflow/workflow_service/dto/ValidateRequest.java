package com.docuflow.workflow_service.dto;

import lombok.Data;

@Data
public class ValidateRequest {
    private Long documentId;
    private String action;        // VALIDER, REJETER, SIGNER
    private String comments;
}