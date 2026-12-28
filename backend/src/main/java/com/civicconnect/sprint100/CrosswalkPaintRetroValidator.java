package com.civicconnect.sprint100;

import java.util.Objects;

public final class CrosswalkPaintRetroValidator {

    public record CrosswalkPaintRetroOutcome(
        String subjectId,
        double normalizedValue,
        boolean compliant,
        double marginToCeiling,
        String unit
    ) {}

    public CrosswalkPaintRetroOutcome verify(String subjectId, double rawValue, double weightDeltaPct) {
        Objects.requireNonNull(subjectId, "subjectId must not be null");
        if (subjectId.isBlank()) {
            throw new IllegalArgumentException("subjectId must not be blank");
        }
        if (!Double.isFinite(rawValue) || rawValue < 0.0 || weightDeltaPct < -40.0) {
            throw new IllegalArgumentException("Invalid threshold input for CrosswalkPaintRetro");
        }
        double normalized = Math.round((rawValue * (1.0 + weightDeltaPct / 100.0)) * 100.0) / 100.0;
        boolean ok = normalized >= 180 && normalized <= 600;
        double margin = Math.round((600 - normalized) * 100.0) / 100.0;
        return new CrosswalkPaintRetroOutcome(subjectId.trim(), normalized, ok, margin, "mcd");
    }
}
