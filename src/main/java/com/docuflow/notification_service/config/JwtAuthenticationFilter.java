package com.docuflow.notification_service.config;

import com.docuflow.notification_service.dto.ValidateTokenResponse;
import com.docuflow.notification_service.service.AuthClient;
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

@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final AuthClient authClient;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        String path = request.getRequestURI();

        // ✅ Ignorer WebSocket, SockJS, erreurs et endpoints publics
        if (path.startsWith("/ws") ||
                path.startsWith("/topic") ||
                path.startsWith("/app") ||
                path.equals("/error") ||
                path.startsWith("/error/") ||
                path.startsWith("/actuator") ||
                path.startsWith("/public/")) {
            filterChain.doFilter(request, response);
            return;
        }

        String authHeader = request.getHeader("Authorization");

        // Si pas de token, continuer (Spring Security refusera ensuite)
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(7);

        try {
            // Valider le token auprès de l'Auth Service
            ValidateTokenResponse validation = authClient.validateToken("Bearer " + token);

            if (validation != null && validation.isValid()) {

                UserDetails userDetails = User.builder()
                        .username(validation.getEmail())
                        .password("")
                        .authorities(Collections.singletonList(
                                new SimpleGrantedAuthority("ROLE_" + validation.getRole())))
                        .build();

                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(
                                userDetails,
                                null,
                                userDetails.getAuthorities()
                        );

                SecurityContextHolder.getContext().setAuthentication(authentication);
                log.debug("✅ Utilisateur authentifié: {} avec rôle: {}",
                        validation.getEmail(), validation.getRole());
            }

        } catch (FeignException e) {
            log.error("❌ Erreur Feign lors de la validation du token - Status: {}", e.status());
        } catch (Exception e) {
            log.error("❌ Erreur inattendue: {}", e.getMessage());
        }

        filterChain.doFilter(request, response);
    }
}