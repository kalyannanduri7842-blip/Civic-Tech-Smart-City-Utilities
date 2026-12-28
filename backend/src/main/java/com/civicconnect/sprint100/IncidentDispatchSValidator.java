package com.civicconnect.sprint100;

import java.util.Objects;

public final class IncidentDispatchSValidator {

    public record IncidentDispatchSOutcome(
        String subjectId,
        double normalizedValue,
        boolean compliant,
        double marginToCeiling,
        String unit
    ) {}

    public IncidentDispatchSOutcome verify(String subjectId, double rawValue, double weightDeltaPct) {
        Objects.requireNonNull(subjectId, "subjectId must not be null");
        if (subjectId.isBlank()) {
            throw new IllegalArgumentException("subjectId must not be blank");
        }
        if (!Double.isFinite(rawValue) || rawValue < 0.0 || weightDeltaPct < -40.0) {
            throw new IllegalArgumentException("Invalid threshold input for IncidentDispatchS");
        }
        double normalized = Math.round((rawValue * (1.0 + weightDeltaPct / 100.0)) * 100.0) / 100.0;
        boolean ok = normalized >= 5 && normalized <= 90;
        double margin = Math.round((90 - normalized) * 100.0) / 100.0;
        return new IncidentDispatchSOutcome(subjectId.trim(), normalized, ok, margin, "seconds");
    }
}
