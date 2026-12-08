package com.library.management.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public class ReadingChallengeProgressRequest {

    @NotNull(message = "Pages read is required")
    @Min(value = 1, message = "Pages read must be at least 1")
    @Max(value = 10000, message = "A single update cannot exceed 10,000 pages")
    private Integer pagesRead;

    public Integer getPagesRead() {
        return pagesRead;
    }

    public void setPagesRead(Integer pagesRead) {
        this.pagesRead = pagesRead;
    }
}
