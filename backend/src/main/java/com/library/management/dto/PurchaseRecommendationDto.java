package com.library.management.dto;

public record PurchaseRecommendationDto(
        BookDemandDto book,
        double estimatedMonthlyDemand,
        int additionalCopies,
        String reason) {
}
