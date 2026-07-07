package com.docuflow.workflow_service.dto;

import lombok.Data;

@Data
public class WorkflowRequest {
    private Long documentId;
    private String status;
    private String comments;
}