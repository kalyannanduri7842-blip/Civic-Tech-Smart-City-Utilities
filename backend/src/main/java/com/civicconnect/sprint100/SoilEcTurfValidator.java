package com.civicconnect.sprint100;

import java.util.Objects;

public final class SoilEcTurfValidator {

    public record SoilEcTurfOutcome(
        String subjectId,
        double normalizedValue,
        boolean compliant,
        double marginToCeiling,
        String unit
    ) {}

    public SoilEcTurfOutcome verify(String subjectId, double rawValue, double weightDeltaPct) {
        Objects.requireNonNull(subjectId, "subjectId must not be null");
        if (subjectId.isBlank()) {
            throw new IllegalArgumentException("subjectId must not be blank");
        }
        if (!Double.isFinite(rawValue) || rawValue < 0.0 || weightDeltaPct < -40.0) {
            throw new IllegalArgumentException("Invalid threshold input for SoilEcTurf");
        }
        double normalized = Math.round((rawValue * (1.0 + weightDeltaPct / 100.0)) * 100.0) / 100.0;
        boolean ok = normalized >= 0.1 && normalized <= 1.8;
        double margin = Math.round((1.8 - normalized) * 100.0) / 100.0;
        return new SoilEcTurfOutcome(subjectId.trim(), normalized, ok, margin, "dS_per_m");
    }
}
