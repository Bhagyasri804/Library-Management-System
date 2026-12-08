package com.library.management.controller;

import com.library.management.dto.BookDemandDto;
import com.library.management.dto.DemandTrendDto;
import com.library.management.dto.IntelligenceOverviewDto;
import com.library.management.dto.PurchaseRecommendationDto;
import com.library.management.dto.StockRiskDto;
import com.library.management.dto.UnderutilizedBookDto;
import com.library.management.service.LibraryIntelligenceService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/intelligence")
@PreAuthorize("hasRole('ADMIN')")
public class LibraryIntelligenceController {

    private final LibraryIntelligenceService intelligenceService;

    public LibraryIntelligenceController(LibraryIntelligenceService intelligenceService) {
        this.intelligenceService = intelligenceService;
    }

    @GetMapping("/overview")
    public ResponseEntity<IntelligenceOverviewDto> getOverview(
            @RequestParam(defaultValue = "90") int days,
            @RequestParam(defaultValue = "6") int months) {
        return ResponseEntity.ok(intelligenceService.getOverview(days, months));
    }

    @GetMapping("/demand")
    public ResponseEntity<List<BookDemandDto>> getDemand(
            @RequestParam(defaultValue = "90") int days) {
        return ResponseEntity.ok(intelligenceService.getDemand(days));
    }

    @GetMapping("/stock-risks")
    public ResponseEntity<List<StockRiskDto>> getStockRisks(
            @RequestParam(defaultValue = "90") int days) {
        return ResponseEntity.ok(intelligenceService.getStockRisks(days));
    }

    @GetMapping("/trends")
    public ResponseEntity<DemandTrendDto> getTrends(
            @RequestParam(defaultValue = "6") int months) {
        return ResponseEntity.ok(intelligenceService.getTrends(months));
    }

    @GetMapping("/purchase-recommendations")
    public ResponseEntity<List<PurchaseRecommendationDto>> getPurchaseRecommendations(
            @RequestParam(defaultValue = "90") int days) {
        return ResponseEntity.ok(intelligenceService.getPurchaseRecommendations(days));
    }

    @GetMapping("/underutilized")
    public ResponseEntity<List<UnderutilizedBookDto>> getUnderutilized(
            @RequestParam(defaultValue = "90") int days) {
        return ResponseEntity.ok(intelligenceService.getUnderutilized(days));
    }
}
