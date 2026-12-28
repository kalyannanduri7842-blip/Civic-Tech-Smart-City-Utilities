package com.civicconnect.sprint100;

import java.util.Objects;

public final class MethaneLandfillValidator {

    public record MethaneLandfillOutcome(
        String subjectId,
        double normalizedValue,
        boolean compliant,
        double marginToCeiling,
        String unit
    ) {}

    public MethaneLandfillOutcome verify(String subjectId, double rawValue, double weightDeltaPct) {
        Objects.requireNonNull(subjectId, "subjectId must not be null");
        if (subjectId.isBlank()) {
            throw new IllegalArgumentException("subjectId must not be blank");
        }
        if (!Double.isFinite(rawValue) || rawValue < 0.0 || weightDeltaPct < -40.0) {
            throw new IllegalArgumentException("Invalid threshold input for MethaneLandfill");
        }
        double normalized = Math.round((rawValue * (1.0 + weightDeltaPct / 100.0)) * 100.0) / 100.0;
        boolean ok = normalized >= 60 && normalized <= 100;
        double margin = Math.round((100 - normalized) * 100.0) / 100.0;
        return new MethaneLandfillOutcome(subjectId.trim(), normalized, ok, margin, "pct");
    }
}
