package com.docuflow.workflow_service.service;

import com.docuflow.workflow_service.dto.DocumentResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class KafkaProducerService {

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    public void sendDocumentValidated(Long documentId, String validatedBy,
                                      DocumentResponse doc) {
        try {
            Map<String, Object> event = new HashMap<>();
            event.put("type", "DOCUMENT_VALIDATED");
            event.put("documentId", documentId);
            event.put("validatedBy", validatedBy);
            event.put("timestamp", System.currentTimeMillis());

            // ✅ Nouveaux champs depuis le document
            if (doc != null) {
                event.put("documentType",      doc.getType());
                event.put("objet",             doc.getObjet());
                event.put("numero",            doc.getNumero());
                event.put("destinataire",      doc.getDestinataire());
                event.put("destinataireEmail", doc.getDestinataireEmail());
                event.put("expediteur",        doc.getExpediteur());
                event.put("expediteurEmail",   doc.getExpediteurEmail());
            }

            String message = objectMapper.writeValueAsString(event);
            kafkaTemplate.send("document-validated", message);
            log.info("📨 DOCUMENT_VALIDATED envoyé pour doc {}", documentId);
        } catch (Exception e) {
            log.error("Erreur Kafka DOCUMENT_VALIDATED: {}", e.getMessage());
        }
    }

    public void sendSignatureRequired(Long documentId, String requiredFrom,
                                      String validatedBy, DocumentResponse doc) {
        try {
            Map<String, Object> event = new HashMap<>();
            event.put("type", "SIGNATURE_REQUIRED");
            event.put("documentId", documentId);
            event.put("requiredFrom", requiredFrom);
            event.put("validatedBy", validatedBy);
            event.put("timestamp", System.currentTimeMillis());

            // ✅ Nouveaux champs
            if (doc != null) {
                event.put("documentType", doc.getType());
                event.put("objet",        doc.getObjet());
                event.put("numero",       doc.getNumero());
            }

            String message = objectMapper.writeValueAsString(event);
            kafkaTemplate.send("signature-required", message);
            log.info("📨 SIGNATURE_REQUIRED envoyé pour doc {}", documentId);
        } catch (Exception e) {
            log.error("Erreur Kafka SIGNATURE_REQUIRED: {}", e.getMessage());
        }
    }
}