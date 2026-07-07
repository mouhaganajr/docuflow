package com.docuflow.notification_service.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.docuflow.notification_service.dto.DocumentEvent;
import com.docuflow.notification_service.dto.UserDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class KafkaConsumerService {

    private final EmailService emailService;
    private final WebSocketService webSocketService;
    private final ObjectMapper objectMapper;
    private final AuthClient authClient;

    @KafkaListener(topics = "document-validated", groupId = "notification-group")
    public void consumeDocumentValidated(String message) {
        try {
            DocumentEvent event = objectMapper.readValue(message, DocumentEvent.class);
            log.info("📨 Reçu événement DOCUMENT_VALIDATED: documentId={}", event.getDocumentId());

            if (event.getValidatedBy() != null) {
                emailService.sendEmail(
                        event.getValidatedBy(),
                        "✅ Document validé et distribué - N°" + event.getDocumentId(),
                        String.format(
                                "Bonjour,<br><br>" +
                                        "Votre document a été <b>validé et distribué</b> avec succès.<br><br>" +
                                        "<table style='border-collapse:collapse;width:100%%'>" +
                                        "<tr><td style='padding:8px;background:#f8f9fa;font-weight:bold'>Référence</td>" +
                                        "<td style='padding:8px'>N°%d</td></tr>" +
                                        "</table><br>" +
                                        "Cordialement,<br><b>DocuFlow</b>",
                                event.getDocumentId()
                        )
                );
                log.info("✅ Email envoyé au créateur: {}", event.getValidatedBy());
            }

            if ("SORTANT".equals(event.getDocumentType())
                    && event.getDestinataireEmail() != null
                    && !event.getDestinataireEmail().isBlank()) {
                emailService.sendEmail(
                        event.getDestinataireEmail(),
                        "📬 Vous avez reçu un courrier officiel",
                        String.format(
                                "Bonjour %s,<br><br>" +
                                        "Vous avez reçu un <b>courrier officiel</b> de DocuFlow.<br><br>" +
                                        "<table style='border-collapse:collapse;width:100%%'>" +
                                        "<tr><td style='padding:8px;background:#f8f9fa;font-weight:bold'>Référence</td>" +
                                        "<td style='padding:8px'>N°%d</td></tr>" +
                                        "<tr><td style='padding:8px;background:#f8f9fa;font-weight:bold'>Objet</td>" +
                                        "<td style='padding:8px'>%s</td></tr>" +
                                        "</table><br>" +
                                        "Cordialement,<br><b>DocuFlow</b>",
                                event.getDestinataire() != null ? event.getDestinataire() : "",
                                event.getDocumentId(),
                                event.getObjet() != null ? event.getObjet() : ""
                        )
                );
                log.info("✅ Email envoyé au destinataire externe: {}", event.getDestinataireEmail());
            }

            if ("ENTRANT".equals(event.getDocumentType())
                    && event.getExpediteurEmail() != null
                    && !event.getExpediteurEmail().isBlank()) {
                emailService.sendEmail(
                        event.getExpediteurEmail(),
                        "📥 Accusé de réception - N°" + event.getDocumentId(),
                        String.format(
                                "Bonjour %s,<br><br>" +
                                        "Votre courrier a bien été <b>reçu et traité</b>.<br><br>" +
                                        "<table style='border-collapse:collapse;width:100%%'>" +
                                        "<tr><td style='padding:8px;background:#f8f9fa;font-weight:bold'>Référence</td>" +
                                        "<td style='padding:8px'>N°%d</td></tr>" +
                                        "<tr><td style='padding:8px;background:#f8f9fa;font-weight:bold'>Objet</td>" +
                                        "<td style='padding:8px'>%s</td></tr>" +
                                        "</table><br>" +
                                        "Cordialement,<br><b>DocuFlow</b>",
                                event.getExpediteur() != null ? event.getExpediteur() : "",
                                event.getDocumentId(),
                                event.getObjet() != null ? event.getObjet() : ""
                        )
                );
                log.info("✅ Accusé de réception envoyé à: {}", event.getExpediteurEmail());
            }

            webSocketService.sendNotification(
                    "/topic/notifications",
                    "DOCUMENT_VALIDATED",
                    "Document " + event.getDocumentId() + " validé par " + event.getValidatedBy(),
                    event.getDocumentId()
            );

        } catch (Exception e) {
            log.error("❌ Erreur traitement événement document-validated: {}", e.getMessage());
        }
    }

    @KafkaListener(topics = "signature-required", groupId = "notification-group")
    public void consumeSignatureRequired(String message) {
        try {
            DocumentEvent event = objectMapper.readValue(message, DocumentEvent.class);
            log.info("📨 Reçu événement SIGNATURE_REQUIRED: documentId={}", event.getDocumentId());

            List<UserDto> recipients = resolveSignatureRecipients(event.getService());

            for (UserDto user : recipients) {
                emailService.sendEmail(
                        user.getEmail(),
                        "✍️ Signature requise - Document N°" + event.getDocumentId(),
                        String.format(
                                "Bonjour %s,<br><br>" +
                                        "Le document <b>N°%d</b> (%s) créé par %s est en attente de votre signature.<br><br>" +
                                        "Connectez-vous à DocuFlow pour signer le document.<br><br>" +
                                        "Cordialement,<br><b>DocuFlow</b>",
                                user.getFullName() != null ? user.getFullName() : "",
                                event.getDocumentId(),
                                event.getObjet() != null ? event.getObjet() : "",
                                event.getValidatedBy() != null ? event.getValidatedBy() : ""
                        )
                );
                log.info("✅ Email signature requise envoyé à: {} ({})", user.getEmail(), user.getRole());
            }

            if (recipients.isEmpty()) {
                log.warn("⚠️ Aucun destinataire trouvé pour SIGNATURE_REQUIRED, service={}", event.getService());
            }

            webSocketService.sendNotification(
                    "/topic/notifications",
                    "SIGNATURE_REQUIRED",
                    "Signature requise pour le document " + event.getDocumentId(),
                    event.getDocumentId()
            );

        } catch (Exception e) {
            log.error("❌ Erreur traitement événement signature-required: {}", e.getMessage());
        }
    }

    // ── Résolution des destinataires : GESTIONNAIRE du service + tous les ADMIN ──
    private List<UserDto> resolveSignatureRecipients(String service) {
        try {
            List<UserDto> allUsers = authClient.getAllUsersInternal();
            return allUsers.stream()
                    .filter(u -> u.isActive() && (
                            "ADMIN".equals(u.getRole()) ||
                                    ("GESTIONNAIRE".equals(u.getRole()) && service != null && service.equals(u.getService()))
                    ))
                    .toList();
        } catch (Exception e) {
            log.error("❌ Erreur récupération utilisateurs depuis Auth Service: {}", e.getMessage());
            return List.of();
        }
    }
}