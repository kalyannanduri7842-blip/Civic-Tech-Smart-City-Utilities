package com.civicconnect.sprint100;

import java.util.Objects;

public final class SmartSignalCycleValidator {

    public record SmartSignalCycleOutcome(
        String subjectId,
        double normalizedValue,
        boolean compliant,
        double marginToCeiling,
        String unit
    ) {}

    public SmartSignalCycleOutcome verify(String subjectId, double rawValue, double weightDeltaPct) {
        Objects.requireNonNull(subjectId, "subjectId must not be null");
        if (subjectId.isBlank()) {
            throw new IllegalArgumentException("subjectId must not be blank");
        }
        if (!Double.isFinite(rawValue) || rawValue < 0.0 || weightDeltaPct < -40.0) {
            throw new IllegalArgumentException("Invalid threshold input for SmartSignalCycle");
        }
        double normalized = Math.round((rawValue * (1.0 + weightDeltaPct / 100.0)) * 100.0) / 100.0;
        boolean ok = normalized >= 30 && normalized <= 120;
        double margin = Math.round((120 - normalized) * 100.0) / 100.0;
        return new SmartSignalCycleOutcome(subjectId.trim(), normalized, ok, margin, "seconds");
    }
}
