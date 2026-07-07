package com.docuflow.document_service.config;

import com.docuflow.document_service.dto.ValidateTokenResponse;
import com.docuflow.document_service.service.AuthClient;
import feign.FeignException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final AuthClient authClient;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {

        String path = request.getRequestURI();

        // Ignorer les endpoints publics
        if (path.equals("/actuator/health") || path.startsWith("/public/")) {
            filterChain.doFilter(request, response);
            return;
        }

        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Token manquant ou invalide");
            return;
        }

        String token = authHeader.substring(7);

        try {
            ValidateTokenResponse validation = authClient.validateToken("Bearer " + token);

            if (!validation.isValid()) {
                response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Token invalide");
                return;
            }

            // ✅ Stocker email + service dans les details
            UserDetails userDetails = User.builder()
                    .username(validation.getEmail())
                    .password("")
                    .authorities(Collections.singletonList(
                            new SimpleGrantedAuthority("ROLE_" + validation.getRole())
                    ))
                    .build();

            UsernamePasswordAuthenticationToken authentication =
                    new UsernamePasswordAuthenticationToken(
                            userDetails,
                            token,
                            userDetails.getAuthorities()
                    );

            // ✅ Stocker le service dans les details de l'authentification
            Map<String, String> details = new HashMap<>();
            details.put("service", validation.getService() != null ? validation.getService() : "");
            details.put("email",   validation.getEmail());
            authentication.setDetails(details);

            SecurityContextHolder.getContext().setAuthentication(authentication);

        } catch (FeignException e) {
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Erreur de validation du token");
            return;
        }

        filterChain.doFilter(request, response);
    }
}