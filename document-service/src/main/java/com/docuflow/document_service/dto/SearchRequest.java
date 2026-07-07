package com.docuflow.document_service.dto;

import lombok.Data;

@Data
public class SearchRequest {
    private String keyword;
    private String type;
    private String status;
    private int page = 0;
    private int size = 10;
}