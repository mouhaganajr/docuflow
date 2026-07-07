package com.docuflow.notification_service.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public void sendEmail(String to, String subject, String content) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(buildHtmlEmail(content), true);

            mailSender.send(message);
            log.info("✅ Email envoyé à {}", to);
        } catch (MessagingException e) {
            log.error("❌ Erreur envoi email à {}: {}", to, e.getMessage());
        }
    }

    private String buildHtmlEmail(String content) {
        return """
        <!DOCTYPE html>
        <html>
        <head><meta charset="UTF-8"></head>
        <body style="font-family: Arial, sans-serif;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd;">
                <div style="background-color: #2563eb; color: white; padding: 10px; text-align: center;">
                    <h2>📬 DocuFlow</h2>
                </div>
                <div style="padding: 20px;">
                    <p>Bonjour,</p>
                    <p style="font-size: 16px; line-height: 1.5;">%s</p>
                    <hr style="margin: 20px 0;">
                    <p style="color: #666; font-size: 12px;">Cet email a été généré automatiquement. Merci de ne pas y répondre.</p>
                </div>
            </div>
        </body>
        </html>
        """.formatted(content);
    }
}