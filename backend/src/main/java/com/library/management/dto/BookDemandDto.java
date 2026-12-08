package com.library.management.dto;

public record BookDemandDto(
        Long bookId,
        String title,
        String author,
        String isbn,
        int totalCopies,
        int availableCopies,
        long borrowCount,
        long reservationCount,
        boolean inventoryDataValid) {
}
