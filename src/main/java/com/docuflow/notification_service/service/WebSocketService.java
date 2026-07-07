package com.docuflow.notification_service.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class WebSocketService {

    private final SimpMessagingTemplate messagingTemplate;

    public void sendNotification(String destination, String type, String message, Long documentId) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("type", type);
        payload.put("message", message);
        payload.put("documentId", documentId);
        payload.put("timestamp", System.currentTimeMillis());

        // Correction : spécifier explicitement le type
        messagingTemplate.convertAndSend(destination, (Object) payload);
        log.info("📡 WebSocket notification envoyée à {}: {}", destination, type);
    }

    public void sendDashboardUpdate(Map<String, Object> update) {
        messagingTemplate.convertAndSend("/topic/dashboard", (Object) update);
        log.info("📊 Dashboard mis à jour");
    }
}