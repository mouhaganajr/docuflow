package com.docuflow.workflow_service.config;

import com.docuflow.workflow_service.dto.ValidateTokenResponse;
import com.docuflow.workflow_service.service.AuthClient;
import feign.FeignException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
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

@Slf4j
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

            if (validation != null && validation.isValid()) {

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

                // ✅ Stocker le service dans les details
                Map<String, String> details = new HashMap<>();
                details.put("service", validation.getService() != null ? validation.getService() : "");
                details.put("email",   validation.getEmail());
                authentication.setDetails(details);

                SecurityContextHolder.getContext().setAuthentication(authentication);

                log.debug("✅ Authentifié: {} | rôle: {} | service: {}",
                        validation.getEmail(), validation.getRole(), validation.getService());

            } else {
                response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Token invalide");
                return;
            }

        } catch (FeignException e) {
            log.error("❌ Erreur Feign: {}", e.status());
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Erreur de validation du token");
            return;
        } catch (Exception e) {
            log.error("❌ Erreur inattendue: {}", e.getMessage());
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Erreur interne");
            return;
        }

        filterChain.doFilter(request, response);
    }
}