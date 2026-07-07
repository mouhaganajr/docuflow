package com.docuflow.workflow_service.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WorkflowResponse {
    private Long id;
    private Long documentId;
    private String status;
    private String currentStep;
    private String nextStep;
    private String validationHistory;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}