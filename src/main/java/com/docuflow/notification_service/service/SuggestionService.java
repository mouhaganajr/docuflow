package com.docuflow.notification_service.service;

import com.docuflow.notification_service.dto.SuggestionResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class SuggestionService {

    public SuggestionResponse analyzeDocument(String content, String objet) {
        String text = (content != null ? content.toLowerCase() : "") + " " +
                (objet != null ? objet.toLowerCase() : "");

        // Détection par mots-clés
        if (containsAny(text, "facture", "invoice", "€", "euro", "tva", "paiement")) {
            return SuggestionResponse.builder()
                    .suggestedType("FACTURE")
                    .suggestedService("COMPTABILITÉ")
                    .suggestedPriority("ÉLEVÉE")
                    .reason("Détection de mots-clés liés à la facturation")
                    .build();
        }

        if (containsAny(text, "contrat", "accord", "signature", "convention", "cgv")) {
            return SuggestionResponse.builder()
                    .suggestedType("CONTRAT")
                    .suggestedService("JURIDIQUE")
                    .suggestedPriority("ÉLEVÉE")
                    .reason("Détection de mots-clés contractuels")
                    .build();
        }

        if (containsAny(text, "recrutement", "embauche", "candidat", "poste", "rh", "entretien")) {
            return SuggestionResponse.builder()
                    .suggestedType("RH")
                    .suggestedService("RESSOURCES HUMAINES")
                    .suggestedPriority("NORMALE")
                    .reason("Détection de mots-clés RH")
                    .build();
        }

        if (containsAny(text, "commande", "achat", "fournisseur", "devis", "stock")) {
            return SuggestionResponse.builder()
                    .suggestedType("COMMANDE")
                    .suggestedService("ACHATS")
                    .suggestedPriority("NORMALE")
                    .reason("Détection de mots-clés achats")
                    .build();
        }

        return SuggestionResponse.builder()
                .suggestedType("AUTRE")
                .suggestedService("GENERAL")
                .suggestedPriority("BASSE")
                .reason("Aucun mot-clé spécifique détecté")
                .build();
    }

    private boolean containsAny(String text, String... keywords) {
        for (String keyword : keywords) {
            if (text.contains(keyword.toLowerCase())) {
                return true;
            }
        }
        return false;
    }
}