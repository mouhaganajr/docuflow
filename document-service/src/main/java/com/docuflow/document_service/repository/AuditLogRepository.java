package com.docuflow.document_service.repository;

import com.docuflow.document_service.model.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    // Méthode explicite (optionnelle, JpaRepository la fournit déjà)
    Page<AuditLog> findAll(Pageable pageable);
}