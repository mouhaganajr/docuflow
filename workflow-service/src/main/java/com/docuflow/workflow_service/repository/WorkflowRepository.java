package com.docuflow.workflow_service.repository;

import com.docuflow.workflow_service.model.Workflow;
import com.docuflow.workflow_service.model.WorkflowStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WorkflowRepository extends JpaRepository<Workflow, Long> {
    Optional<Workflow> findByDocumentId(Long documentId);
    List<Workflow> findByStatus(WorkflowStatus status);
}