package com.civicconnect.sprint100;

import java.util.Objects;

public final class HoardingWindOkValidator {

    public record HoardingWindOkOutcome(
        String subjectId,
        double normalizedValue,
        boolean compliant,
        double marginToCeiling,
        String unit
    ) {}

    public HoardingWindOkOutcome verify(String subjectId, double rawValue, double weightDeltaPct) {
        Objects.requireNonNull(subjectId, "subjectId must not be null");
        if (subjectId.isBlank()) {
            throw new IllegalArgumentException("subjectId must not be blank");
        }
        if (!Double.isFinite(rawValue) || rawValue < 0.0 || weightDeltaPct < -40.0) {
            throw new IllegalArgumentException("Invalid threshold input for HoardingWindOk");
        }
        double normalized = Math.round((rawValue * (1.0 + weightDeltaPct / 100.0)) * 100.0) / 100.0;
        boolean ok = normalized >= 1 && normalized <= 365;
        double margin = Math.round((365 - normalized) * 100.0) / 100.0;
        return new HoardingWindOkOutcome(subjectId.trim(), normalized, ok, margin, "days_old");
    }
}
