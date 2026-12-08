package com.library.management.dto;

public record StockRiskDto(
        BookDemandDto book,
        int riskScore,
        String riskLevel,
        String explanation) {
}
