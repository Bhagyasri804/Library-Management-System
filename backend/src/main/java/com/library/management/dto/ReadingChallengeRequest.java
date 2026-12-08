package com.library.management.dto;

import com.library.management.model.ReadingChallengeType;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public class ReadingChallengeRequest {

    @NotNull(message = "Challenge type is required")
    private ReadingChallengeType type;

    @NotNull(message = "A target is required")
    @Min(value = 1, message = "Target must be at least 1")
    @Max(value = 1000000, message = "Target cannot exceed 1,000,000")
    private Integer target;

    public ReadingChallengeType getType() {
        return type;
    }

    public void setType(ReadingChallengeType type) {
        this.type = type;
    }

    public Integer getTarget() {
        return target;
    }

    public void setTarget(Integer target) {
        this.target = target;
    }
}
