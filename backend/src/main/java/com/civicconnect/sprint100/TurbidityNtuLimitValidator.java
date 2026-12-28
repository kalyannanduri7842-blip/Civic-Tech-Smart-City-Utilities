package com.civicconnect.sprint100;

import java.util.Objects;

public final class TurbidityNtuLimitValidator {

    public record TurbidityNtuLimitOutcome(
        String subjectId,
        double normalizedValue,
        boolean compliant,
        double marginToCeiling,
        String unit
    ) {}

    public TurbidityNtuLimitOutcome verify(String subjectId, double rawValue, double weightDeltaPct) {
        Objects.requireNonNull(subjectId, "subjectId must not be null");
        if (subjectId.isBlank()) {
            throw new IllegalArgumentException("subjectId must not be blank");
        }
        if (!Double.isFinite(rawValue) || rawValue < 0.0 || weightDeltaPct < -40.0) {
            throw new IllegalArgumentException("Invalid threshold input for TurbidityNtuLimit");
        }
        double normalized = Math.round((rawValue * (1.0 + weightDeltaPct / 100.0)) * 100.0) / 100.0;
        boolean ok = normalized >= 0.05 && normalized <= 1.0;
        double margin = Math.round((1.0 - normalized) * 100.0) / 100.0;
        return new TurbidityNtuLimitOutcome(subjectId.trim(), normalized, ok, margin, "NTU");
    }
}
