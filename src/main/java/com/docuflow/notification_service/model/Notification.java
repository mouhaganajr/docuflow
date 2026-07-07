package com.docuflow.notification_service.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long documentId;

    @Column(nullable = false)
    private String recipient;

    private String subject;

    @Column(length = 2000)
    private String content;

    @Enumerated(EnumType.STRING)
    private NotificationType type;

    private boolean sent = false;

    private LocalDateTime sentAt;

    private String errorMessage;
}