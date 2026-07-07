package com.docuflow.notification_service.controller;

import com.docuflow.notification_service.dto.SuggestionResponse;
import com.docuflow.notification_service.service.SuggestionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final SuggestionService suggestionService;

    @PostMapping("/suggest")
    public ResponseEntity<SuggestionResponse> suggestDocumentType(
            @RequestParam(required = false) String content,
            @RequestParam(required = false) String objet) {
        return ResponseEntity.ok(suggestionService.analyzeDocument(content, objet));
    }
}