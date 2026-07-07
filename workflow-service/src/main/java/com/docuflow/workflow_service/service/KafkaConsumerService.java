package com.docuflow.workflow_service.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class KafkaConsumerService {

    @KafkaListener(topics = "document-validated", groupId = "workflow-group")
    public void consumeDocumentValidated(String message) {
        log.info("📬 Reçu événement DOCUMENT_VALIDATED: {}", message);
        // Ici, vous pourriez envoyer un email ou une notification
    }

    @KafkaListener(topics = "signature-required", groupId = "workflow-group")
    public void consumeSignatureRequired(String message) {
        log.info("📬 Reçu événement SIGNATURE_REQUIRED: {}", message);
        // Ici, vous pourriez notifier les signataires
    }
}