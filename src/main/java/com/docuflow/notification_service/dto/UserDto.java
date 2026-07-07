package com.docuflow.notification_service.dto;

import lombok.Data;

@Data
public class UserDto {
    private Long id;
    private String email;
    private String fullName;
    private String role;
    private String service;
    private boolean active;
}