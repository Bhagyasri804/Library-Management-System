package com.library.management.service;

import com.library.management.dto.BookDemandDto;
import com.library.management.dto.DemandTrendDto;
import com.library.management.dto.IntelligenceOverviewDto;
import com.library.management.dto.MonthlyBorrowTrendDto;
import com.library.management.dto.PurchaseRecommendationDto;
import com.library.management.dto.StockRiskDto;
import com.library.management.dto.UnderutilizedBookDto;
import com.library.management.model.ReservationStatus;
import com.library.management.repository.BookDailyBorrowProjection;
import com.library.management.repository.BookInventoryProjection;
import com.library.management.repository.BookRepository;
import com.library.management.repository.BookReservationCountProjection;
import com.library.management.repository.BorrowRecordRepository;
import com.library.management.repository.ReservationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class LibraryIntelligenceService {

    private static final Set<Integer> SUPPORTED_DEMAND_PERIODS = Set.of(30, 90, 180);
    private static final int MAX_TREND_MONTHS = 24;
    private static final DateTimeFormatter MONTH_FORMAT = DateTimeFormatter.ofPattern("yyyy-MM");
    private static final Comparator<BookDemandDto> DEMAND_ORDER = Comparator
            .comparingLong(BookDemandDto::borrowCount).reversed()
            .thenComparing(Comparator.comparingLong(BookDemandDto::reservationCount).reversed())
            .thenComparing(BookDemandDto::title, String.CASE_INSENSITIVE_ORDER);

    private final BookRepository bookRepository;
    private final BorrowRecordRepository borrowRecordRepository;
    private final ReservationRepository reservationRepository;

    public LibraryIntelligenceService(BookRepository bookRepository,
                                      BorrowRecordRepository borrowRecordRepository,
                                      ReservationRepository reservationRepository) {
        this.bookRepository = bookRepository;
        this.borrowRecordRepository = borrowRecordRepository;
        this.reservationRepository = reservationRepository;
    }

    public IntelligenceOverviewDto getOverview(int days, int months) {
        validateDays(days);
        validateMonths(months);

        LocalDate today = LocalDate.now();
        LocalDate demandStart = today.minusDays(days - 1L);
        LocalDate trendStart = YearMonth.from(today).minusMonths(months - 1L).atDay(1);
        LocalDate activityStart = demandStart.isBefore(trendStart) ? demandStart : trendStart;
        AnalysisSnapshot snapshot = loadSnapshot(activityStart, demandStart, today);

        List<BookDemandDto> demand = buildDemand(snapshot, demandStart, today);
        List<StockRiskDto> risks = buildStockRisks(demand, days);
        List<PurchaseRecommendationDto> recommendations = buildRecommendations(demand, days);
        List<UnderutilizedBookDto> underutilized = buildUnderutilized(demand, snapshot, demandStart);
        DemandTrendDto trend = buildTrend(snapshot, months, today);

        return new IntelligenceOverviewDto(
                days,
                months,
                snapshot.books().size(),
                risks.stream().filter(risk -> isHighRisk(risk.riskLevel())).count(),
                countIncreasingDemandBooks(snapshot, trendStart, months),
                recommendations.size(),
                trend.recentPeriodBorrowCount(),
                trend,
                demand.stream().limit(10).toList(),
                risks.stream().filter(risk -> risk.riskScore() > 0).limit(10).toList(),
                recommendations.stream().limit(10).toList(),
                underutilized.stream().limit(10).toList()
        );
    }

    public List<BookDemandDto> getDemand(int days) {
        validateDays(days);
        LocalDate today = LocalDate.now();
        LocalDate startDate = today.minusDays(days - 1L);
        AnalysisSnapshot snapshot = loadSnapshot(startDate, startDate, today);
        return buildDemand(snapshot, startDate, today);
    }

    public List<StockRiskDto> getStockRisks(int days) {
        validateDays(days);
        LocalDate today = LocalDate.now();
        LocalDate startDate = today.minusDays(days - 1L);
        AnalysisSnapshot snapshot = loadSnapshot(startDate, startDate, today);
        return buildStockRisks(buildDemand(snapshot, startDate, today), days);
    }

    public DemandTrendDto getTrends(int months) {
        validateMonths(months);
        LocalDate today = LocalDate.now();
        LocalDate startDate = YearMonth.from(today).minusMonths(months - 1L).atDay(1);
        AnalysisSnapshot snapshot = loadSnapshot(startDate, startDate, today);
        return buildTrend(snapshot, months, today);
    }

    public List<PurchaseRecommendationDto> getPurchaseRecommendations(int days) {
        validateDays(days);
        LocalDate today = LocalDate.now();
        LocalDate startDate = today.minusDays(days - 1L);
        AnalysisSnapshot snapshot = loadSnapshot(startDate, startDate, today);
        return buildRecommendations(buildDemand(snapshot, startDate, today), days);
    }

    public List<UnderutilizedBookDto> getUnderutilized(int days) {
        validateDays(days);
        LocalDate today = LocalDate.now();
        LocalDate startDate = today.minusDays(days - 1L);
        AnalysisSnapshot snapshot = loadSnapshot(startDate, startDate, today);
        return buildUnderutilized(buildDemand(snapshot, startDate, today), snapshot, startDate);
    }

    private AnalysisSnapshot loadSnapshot(LocalDate activityStart, LocalDate reservationStart, LocalDate endDate) {
        List<BookInventoryProjection> inventory = bookRepository.findAllInventoryProjections();
        List<BookDailyBorrowProjection> dailyBorrowing =
                borrowRecordRepository.aggregateDailyBorrowingByBook(activityStart, endDate);
        List<BookReservationCountProjection> reservationCounts =
                reservationRepository.aggregateReservationsByBook(
                        reservationStart, endDate, ReservationStatus.CANCELLED);

        Map<Long, Map<LocalDate, Long>> borrowingByBookAndDate = new HashMap<>();
        for (BookDailyBorrowProjection row : dailyBorrowing) {
            borrowingByBookAndDate
                    .computeIfAbsent(row.getBookId(), ignored -> new HashMap<>())
                    .merge(row.getActivityDate(), row.getBorrowCount(), Long::sum);
        }

        Map<Long, Long> reservationsByBook = new HashMap<>();
        for (BookReservationCountProjection row : reservationCounts) {
            reservationsByBook.put(row.getBookId(), row.getReservationCount());
        }

        Map<Long, BookMetrics> metricsByBook = new HashMap<>();
        for (BookInventoryProjection book : inventory) {
            int rawTotal = book.getTotalCopies() == null ? 0 : book.getTotalCopies();
            int rawAvailable = book.getAvailableCopies() == null ? 0 : book.getAvailableCopies();
            boolean inventoryDataValid = rawTotal >= 0 && rawAvailable >= 0 && rawAvailable <= rawTotal;
            int totalCopies = Math.max(0, rawTotal);
            int availableCopies = Math.min(totalCopies, Math.max(0, rawAvailable));
            metricsByBook.put(book.getId(), new BookMetrics(
                    book,
                    totalCopies,
                    availableCopies,
                    inventoryDataValid,
                    borrowingByBookAndDate.getOrDefault(book.getId(), Map.of()),
                    reservationsByBook.getOrDefault(book.getId(), 0L)
            ));
        }

        return new AnalysisSnapshot(metricsByBook);
    }

    private List<BookDemandDto> buildDemand(AnalysisSnapshot snapshot, LocalDate startDate, LocalDate endDate) {
        return snapshot.books().values().stream()
                .map(metrics -> toDemandDto(metrics, countBorrowings(metrics, startDate, endDate)))
                .sorted(DEMAND_ORDER)
                .toList();
    }

    private List<StockRiskDto> buildStockRisks(List<BookDemandDto> books, int days) {
        return books.stream()
                .map(book -> {
                    if (!book.inventoryDataValid()) {
                        return new StockRiskDto(book, 0, "LOW",
                                "Inventory values are inconsistent; the risk score is suppressed until stock data is corrected.");
                    }

                    long demandEvents = book.borrowCount() + book.reservationCount();
                    double periodMonths = days / 30.0;
                    double demandPressure = Math.min(1.0,
                            demandEvents / (Math.max(1, book.totalCopies()) * periodMonths));
                    double stockScarcity = book.totalCopies() == 0
                            ? (book.availableCopies() == 0 ? 1.0 : 0.0)
                            : 1.0 - book.availableCopies() / (double) book.totalCopies();
                    int score = (int) Math.round(100.0 * demandPressure * (0.5 + 0.5 * stockScarcity));
                    String level = score >= 75 ? "CRITICAL"
                            : score >= 55 ? "HIGH"
                            : score >= 30 ? "MEDIUM" : "LOW";
                    String explanation = String.format(
                            "Score = demand pressure (%.0f%%) × (50%% + 50%% stock scarcity, %.0f%%) = %d/100. " +
                                    "%d of %d copies are available; %d loans and %d reservations were recorded in %d days.",
                            demandPressure * 100,
                            stockScarcity * 100,
                            score,
                            book.availableCopies(),
                            book.totalCopies(),
                            book.borrowCount(),
                            book.reservationCount(),
                            days
                    );
                    return new StockRiskDto(book, score, level, explanation);
                })
                .sorted(Comparator.comparingInt(StockRiskDto::riskScore).reversed()
                        .thenComparing(risk -> risk.book().title(), String.CASE_INSENSITIVE_ORDER))
                .toList();
    }

    private List<PurchaseRecommendationDto> buildRecommendations(List<BookDemandDto> books, int days) {
        List<PurchaseRecommendationDto> recommendations = new ArrayList<>();
        for (BookDemandDto book : books) {
            if (!book.inventoryDataValid()) {
                continue;
            }

            long demandEvents = book.borrowCount() + book.reservationCount();
            double monthlyDemand = demandEvents * 30.0 / days;
            double availableRatio = book.totalCopies() == 0
                    ? (book.availableCopies() == 0 ? 0.0 : 1.0)
                    : book.availableCopies() / (double) book.totalCopies();
            boolean lowStock = book.availableCopies() == 0 || availableRatio <= 0.25;
            boolean highDemand = monthlyDemand >= Math.max(1.0, book.totalCopies() * 0.5);
            if (!lowStock || !highDemand || demandEvents == 0) {
                continue;
            }

            long suggested = Math.max(0L, (long) Math.ceil(monthlyDemand) - book.availableCopies());
            if (suggested == 0) {
                continue;
            }
            int additionalCopies = (int) Math.min(Integer.MAX_VALUE, suggested);
            double roundedMonthlyDemand = Math.round(monthlyDemand * 10.0) / 10.0;
            String reason = String.format(
                    "%d loans and %d non-cancelled reservations over %d days indicate about %.1f demand events per month. " +
                            "Only %d of %d copies are available; the suggestion covers one average month of demand.",
                    book.borrowCount(),
                    book.reservationCount(),
                    days,
                    roundedMonthlyDemand,
                    book.availableCopies(),
                    book.totalCopies()
            );
            recommendations.add(new PurchaseRecommendationDto(
                    book, roundedMonthlyDemand, additionalCopies, reason));
        }

        return recommendations.stream()
                .sorted(Comparator.comparingInt(PurchaseRecommendationDto::additionalCopies).reversed()
                        .thenComparing(Comparator.comparingLong(
                                (PurchaseRecommendationDto recommendation) -> recommendation.book().borrowCount())
                                .reversed())
                        .thenComparing(recommendation -> recommendation.book().title(),
                                String.CASE_INSENSITIVE_ORDER))
                .toList();
    }

    private List<UnderutilizedBookDto> buildUnderutilized(
            List<BookDemandDto> books, AnalysisSnapshot snapshot, LocalDate startDate) {
        return books.stream()
                .filter(book -> book.borrowCount() <= 1)
                .map(book -> {
                    BookMetrics metrics = snapshot.books().get(book.bookId());
                    boolean newlyAdded = metrics.inventory().getCreatedAt() != null
                            && !metrics.inventory().getCreatedAt().toLocalDate().isBefore(startDate);
                    String classification = newlyAdded ? "NEW" : "UNDERUTILIZED";
                    String explanation = newlyAdded
                            ? "Recently added during this analysis period; low borrowing is not yet a reliable signal of weak demand."
                            : "Only " + book.borrowCount() + " borrowing record(s) were found during the selected period.";
                    return new UnderutilizedBookDto(book, classification, explanation);
                })
                .sorted(Comparator.comparing(UnderutilizedBookDto::classification)
                        .thenComparingLong(item -> item.book().borrowCount())
                        .thenComparing(item -> item.book().title(), String.CASE_INSENSITIVE_ORDER))
                .toList();
    }

    private DemandTrendDto buildTrend(AnalysisSnapshot snapshot, int months, LocalDate today) {
        YearMonth currentMonth = YearMonth.from(today);
        YearMonth firstMonth = currentMonth.minusMonths(months - 1L);
        Map<YearMonth, Long> totalsByMonth = new HashMap<>();

        for (BookMetrics metrics : snapshot.books().values()) {
            for (Map.Entry<LocalDate, Long> activity : metrics.borrowingByDate().entrySet()) {
                YearMonth month = YearMonth.from(activity.getKey());
                if (!month.isBefore(firstMonth) && !month.isAfter(currentMonth)) {
                    totalsByMonth.merge(month, activity.getValue(), Long::sum);
                }
            }
        }

        List<MonthlyBorrowTrendDto> monthlyCounts = new ArrayList<>();
        int monthsWithActivity = 0;
        for (int index = 0; index < months; index++) {
            YearMonth month = firstMonth.plusMonths(index);
            long count = totalsByMonth.getOrDefault(month, 0L);
            if (count > 0) {
                monthsWithActivity++;
            }
            monthlyCounts.add(new MonthlyBorrowTrendDto(MONTH_FORMAT.format(month), count));
        }

        int recentWindow = Math.max(1, months / 2);
        int previousWindow = months - recentWindow;
        long previousCount = 0;
        long recentCount = 0;
        for (int index = 0; index < months; index++) {
            long count = monthlyCounts.get(index).borrowCount();
            if (index < previousWindow) {
                previousCount += count;
            } else {
                recentCount += count;
            }
        }

        boolean sufficientHistory = monthsWithActivity >= 2;
        String direction;
        Double changePercentage = null;
        String explanation;
        if (!sufficientHistory) {
            direction = "INSUFFICIENT_DATA";
            explanation = "At least two months with recorded borrowing activity are needed to identify a trend.";
        } else {
            changePercentage = previousCount == 0
                    ? (recentCount == 0 ? 0.0 : 100.0)
                    : (recentCount - previousCount) * 100.0 / previousCount;
            direction = changePercentage > 10 ? "INCREASING"
                    : changePercentage < -10 ? "DECREASING" : "STABLE";
            explanation = String.format(
                    "Borrowing changed from %d records in the previous %d months to %d in the most recent %d months.",
                    previousCount, previousWindow, recentCount, recentWindow);
        }

        return new DemandTrendDto(
                List.copyOf(monthlyCounts),
                direction,
                recentCount,
                previousCount,
                changePercentage,
                monthsWithActivity,
                sufficientHistory,
                explanation
        );
    }

    private long countIncreasingDemandBooks(AnalysisSnapshot snapshot, LocalDate startDate, int months) {
        int recentWindow = Math.max(1, months / 2);
        YearMonth firstMonth = YearMonth.from(startDate);
        YearMonth recentStart = YearMonth.from(LocalDate.now()).minusMonths(recentWindow - 1L);

        return snapshot.books().values().stream()
                .filter(metrics -> {
                    Map<YearMonth, Long> monthlyCounts = metrics.borrowingByDate().entrySet().stream()
                            .filter(entry -> !entry.getKey().isBefore(startDate))
                            .collect(Collectors.groupingBy(
                                    entry -> YearMonth.from(entry.getKey()),
                                    Collectors.summingLong(Map.Entry::getValue)));
                    long previousCount = monthlyCounts.entrySet().stream()
                            .filter(entry -> !entry.getKey().isBefore(firstMonth)
                                    && entry.getKey().isBefore(recentStart))
                            .mapToLong(Map.Entry::getValue)
                            .sum();
                    long recentCount = monthlyCounts.entrySet().stream()
                            .filter(entry -> !entry.getKey().isBefore(recentStart))
                            .mapToLong(Map.Entry::getValue)
                            .sum();
                    long activeMonths = monthlyCounts.values().stream().filter(count -> count > 0).count();
                    return activeMonths >= 2 && recentCount > previousCount;
                })
                .count();
    }

    private BookDemandDto toDemandDto(BookMetrics metrics, long borrowCount) {
        BookInventoryProjection book = metrics.inventory();
        return new BookDemandDto(
                book.getId(),
                book.getTitle(),
                book.getAuthor(),
                book.getIsbn(),
                metrics.totalCopies(),
                metrics.availableCopies(),
                borrowCount,
                metrics.reservationCount(),
                metrics.inventoryDataValid()
        );
    }

    private long countBorrowings(BookMetrics metrics, LocalDate startDate, LocalDate endDate) {
        return metrics.borrowingByDate().entrySet().stream()
                .filter(entry -> !entry.getKey().isBefore(startDate) && !entry.getKey().isAfter(endDate))
                .mapToLong(Map.Entry::getValue)
                .sum();
    }

    private boolean isHighRisk(String riskLevel) {
        return "CRITICAL".equals(riskLevel) || "HIGH".equals(riskLevel);
    }

    private void validateDays(int days) {
        if (!SUPPORTED_DEMAND_PERIODS.contains(days)) {
            throw new IllegalArgumentException("days must be one of 30, 90, or 180.");
        }
    }

    private void validateMonths(int months) {
        if (months < 3 || months > MAX_TREND_MONTHS) {
            throw new IllegalArgumentException("months must be between 3 and 24.");
        }
    }

    private record BookMetrics(
            BookInventoryProjection inventory,
            int totalCopies,
            int availableCopies,
            boolean inventoryDataValid,
            Map<LocalDate, Long> borrowingByDate,
            long reservationCount) {
    }

    private record AnalysisSnapshot(
            Map<Long, BookMetrics> books) {
    }
}
