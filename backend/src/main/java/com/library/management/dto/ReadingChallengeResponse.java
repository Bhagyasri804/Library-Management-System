package com.library.management.dto;

import com.library.management.model.ReadingChallenge;
import com.library.management.model.ReadingChallengeType;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class ReadingChallengeResponse {

    private Long id;
    private ReadingChallengeType type;
    private Integer target;
    private Integer progress;
    private Integer remaining;
    private Integer progressPercentage;
    private String status;
    private LocalDate startDate;
    private LocalDate endDate;
    private LocalDateTime createdAt;
    private boolean badgeEarned;

    public static ReadingChallengeResponse fromChallenge(ReadingChallenge challenge, int progress, LocalDate today) {
        ReadingChallengeResponse response = new ReadingChallengeResponse();
        response.id = challenge.getId();
        response.type = challenge.getType();
        response.target = challenge.getTarget();
        response.progress = progress;
        response.remaining = Math.max(0, challenge.getTarget() - progress);
        response.progressPercentage = (int) Math.min(100L, (long) progress * 100 / challenge.getTarget());
        response.startDate = challenge.getStartDate();
        response.endDate = challenge.getEndDate();
        response.createdAt = challenge.getCreatedAt();
        response.badgeEarned = progress >= challenge.getTarget();
        response.status = response.badgeEarned
                ? "COMPLETED"
                : today.isAfter(challenge.getEndDate()) ? "EXPIRED" : "ACTIVE";
        return response;
    }

    public Long getId() {
        return id;
    }

    public ReadingChallengeType getType() {
        return type;
    }

    public Integer getTarget() {
        return target;
    }

    public Integer getProgress() {
        return progress;
    }

    public Integer getRemaining() {
        return remaining;
    }

    public Integer getProgressPercentage() {
        return progressPercentage;
    }

    public String getStatus() {
        return status;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public boolean isBadgeEarned() {
        return badgeEarned;
    }
}
