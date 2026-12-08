package com.library.management.dto;

import java.util.List;

public record IntelligenceOverviewDto(
        int demandPeriodDays,
        int trendPeriodMonths,
        long totalBooksAnalyzed,
        long highRiskBooks,
        long increasingDemandBooks,
        long purchaseRecommendationCount,
        long recentPeriodBorrowCount,
        DemandTrendDto demandTrend,
        List<BookDemandDto> topDemandedBooks,
        List<StockRiskDto> stockRisks,
        List<PurchaseRecommendationDto> purchaseRecommendations,
        List<UnderutilizedBookDto> underutilizedBooks) {
}
