package com.docuflow.document_service.repository;

import com.docuflow.document_service.model.Document;
import com.docuflow.document_service.model.DocumentType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface DocumentRepository extends JpaRepository<Document, Long> {

    // ── Existantes ──────────────────────────────────────────────────────────

    Page<Document> findByCreatedBy(String email, Pageable pageable);

    Page<Document> findByType(String type, Pageable pageable);

    @Query("SELECT d FROM Document d WHERE " +
            "LOWER(d.objet) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(d.contenu) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(d.expediteur) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    Page<Document> searchByKeyword(@Param("keyword") String keyword, Pageable pageable);

    // Recherche plein texte PostgreSQL
    @Query(value = "SELECT * FROM documents WHERE " +
            "to_tsvector('french', COALESCE(objet, '') || ' ' || " +
            "COALESCE(contenu, '') || ' ' || COALESCE(expediteur, '') || ' ' || " +
            "COALESCE(destinataire, '')) @@ plainto_tsquery('french', :keyword)",
            nativeQuery = true)
    Page<Document> fullTextSearch(@Param("keyword") String keyword, Pageable pageable);

    Page<Document> findByType(DocumentType type, Pageable pageable);

    @Query(value = "SELECT * FROM documents WHERE created_by IN (SELECT email FROM users WHERE service = :service)",
            nativeQuery = true)
    Page<Document> findByService(@Param("service") String service, Pageable pageable);

    //  Filtrer par type ET par service
    @Query("SELECT d FROM Document d WHERE d.type = :type AND d.service = :service")
    Page<Document> findByTypeAndService(
            @Param("type") DocumentType type,
            @Param("service") String service,
            Pageable pageable);
}