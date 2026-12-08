package com.library.management.dto;

import java.util.List;

public record DemandTrendDto(
        List<MonthlyBorrowTrendDto> monthlyBorrowCounts,
        String direction,
        long recentPeriodBorrowCount,
        long previousPeriodBorrowCount,
        Double changePercentage,
        int monthsWithActivity,
        boolean sufficientHistory,
        String explanation) {
}
