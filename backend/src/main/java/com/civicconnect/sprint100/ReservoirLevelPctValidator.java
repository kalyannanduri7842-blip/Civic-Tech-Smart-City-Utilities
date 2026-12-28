package com.civicconnect.sprint100;

import java.util.Objects;

public final class ReservoirLevelPctValidator {

    public record ReservoirLevelPctOutcome(
        String subjectId,
        double normalizedValue,
        boolean compliant,
        double marginToCeiling,
        String unit
    ) {}

    public ReservoirLevelPctOutcome verify(String subjectId, double rawValue, double weightDeltaPct) {
        Objects.requireNonNull(subjectId, "subjectId must not be null");
        if (subjectId.isBlank()) {
            throw new IllegalArgumentException("subjectId must not be blank");
        }
        if (!Double.isFinite(rawValue) || rawValue < 0.0 || weightDeltaPct < -40.0) {
            throw new IllegalArgumentException("Invalid threshold input for ReservoirLevelPct");
        }
        double normalized = Math.round((rawValue * (1.0 + weightDeltaPct / 100.0)) * 100.0) / 100.0;
        boolean ok = normalized >= 35 && normalized <= 95;
        double margin = Math.round((95 - normalized) * 100.0) / 100.0;
        return new ReservoirLevelPctOutcome(subjectId.trim(), normalized, ok, margin, "pct_full");
    }
}
