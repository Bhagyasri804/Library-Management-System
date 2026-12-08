package com.library.management.dto;

public record UnderutilizedBookDto(
        BookDemandDto book,
        String classification,
        String explanation) {
}
