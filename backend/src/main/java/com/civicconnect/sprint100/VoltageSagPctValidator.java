package com.civicconnect.sprint100;

import java.util.Objects;

public final class VoltageSagPctValidator {

    public record VoltageSagPctOutcome(
        String subjectId,
        double normalizedValue,
        boolean compliant,
        double marginToCeiling,
        String unit
    ) {}

    public VoltageSagPctOutcome verify(String subjectId, double rawValue, double weightDeltaPct) {
        Objects.requireNonNull(subjectId, "subjectId must not be null");
        if (subjectId.isBlank()) {
            throw new IllegalArgumentException("subjectId must not be blank");
        }
        if (!Double.isFinite(rawValue) || rawValue < 0.0 || weightDeltaPct < -40.0) {
            throw new IllegalArgumentException("Invalid threshold input for VoltageSagPct");
        }
        double normalized = Math.round((rawValue * (1.0 + weightDeltaPct / 100.0)) * 100.0) / 100.0;
        boolean ok = normalized >= 0 && normalized <= 6;
        double margin = Math.round((6 - normalized) * 100.0) / 100.0;
        return new VoltageSagPctOutcome(subjectId.trim(), normalized, ok, margin, "pct_dev");
    }
}
