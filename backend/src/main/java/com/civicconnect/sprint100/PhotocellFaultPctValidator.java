package com.civicconnect.sprint100;

import java.util.Objects;

public final class PhotocellFaultPctValidator {

    public record PhotocellFaultPctOutcome(
        String subjectId,
        double normalizedValue,
        boolean compliant,
        double marginToCeiling,
        String unit
    ) {}

    public PhotocellFaultPctOutcome verify(String subjectId, double rawValue, double weightDeltaPct) {
        Objects.requireNonNull(subjectId, "subjectId must not be null");
        if (subjectId.isBlank()) {
            throw new IllegalArgumentException("subjectId must not be blank");
        }
        if (!Double.isFinite(rawValue) || rawValue < 0.0 || weightDeltaPct < -40.0) {
            throw new IllegalArgumentException("Invalid threshold input for PhotocellFaultPct");
        }
        double normalized = Math.round((rawValue * (1.0 + weightDeltaPct / 100.0)) * 100.0) / 100.0;
        boolean ok = normalized >= 0 && normalized <= 1.5;
        double margin = Math.round((1.5 - normalized) * 100.0) / 100.0;
        return new PhotocellFaultPctOutcome(subjectId.trim(), normalized, ok, margin, "pct");
    }
}
