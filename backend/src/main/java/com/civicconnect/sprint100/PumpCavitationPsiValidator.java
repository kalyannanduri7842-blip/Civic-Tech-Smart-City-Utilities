package com.civicconnect.sprint100;

import java.util.Objects;

public final class PumpCavitationPsiValidator {

    public record PumpCavitationPsiOutcome(
        String subjectId,
        double normalizedValue,
        boolean compliant,
        double marginToCeiling,
        String unit
    ) {}

    public PumpCavitationPsiOutcome verify(String subjectId, double rawValue, double weightDeltaPct) {
        Objects.requireNonNull(subjectId, "subjectId must not be null");
        if (subjectId.isBlank()) {
            throw new IllegalArgumentException("subjectId must not be blank");
        }
        if (!Double.isFinite(rawValue) || rawValue < 0.0 || weightDeltaPct < -40.0) {
            throw new IllegalArgumentException("Invalid threshold input for PumpCavitationPsi");
        }
        double normalized = Math.round((rawValue * (1.0 + weightDeltaPct / 100.0)) * 100.0) / 100.0;
        boolean ok = normalized >= 18 && normalized <= 90;
        double margin = Math.round((90 - normalized) * 100.0) / 100.0;
        return new PumpCavitationPsiOutcome(subjectId.trim(), normalized, ok, margin, "PSI");
    }
}
