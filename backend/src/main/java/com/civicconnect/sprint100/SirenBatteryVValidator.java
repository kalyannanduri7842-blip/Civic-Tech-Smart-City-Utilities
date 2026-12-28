package com.civicconnect.sprint100;

import java.util.Objects;

public final class SirenBatteryVValidator {

    public record SirenBatteryVOutcome(
        String subjectId,
        double normalizedValue,
        boolean compliant,
        double marginToCeiling,
        String unit
    ) {}

    public SirenBatteryVOutcome verify(String subjectId, double rawValue, double weightDeltaPct) {
        Objects.requireNonNull(subjectId, "subjectId must not be null");
        if (subjectId.isBlank()) {
            throw new IllegalArgumentException("subjectId must not be blank");
        }
        if (!Double.isFinite(rawValue) || rawValue < 0.0 || weightDeltaPct < -40.0) {
            throw new IllegalArgumentException("Invalid threshold input for SirenBatteryV");
        }
        double normalized = Math.round((rawValue * (1.0 + weightDeltaPct / 100.0)) * 100.0) / 100.0;
        boolean ok = normalized >= 24.2 && normalized <= 28.8;
        double margin = Math.round((28.8 - normalized) * 100.0) / 100.0;
        return new SirenBatteryVOutcome(subjectId.trim(), normalized, ok, margin, "volts");
    }
}
