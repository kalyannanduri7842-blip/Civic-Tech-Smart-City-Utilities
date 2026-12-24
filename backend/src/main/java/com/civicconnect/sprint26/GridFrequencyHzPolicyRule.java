package com.civicconnect.sprint26;

import java.util.Objects;

public final class GridFrequencyHzPolicyRule {

    public record GridFrequencyHzVerdict(
        String targetId,
        double adjustedReading,
        boolean withinPolicy,
        double deltaToLimit,
        String unit
    ) {}

    public GridFrequencyHzVerdict evaluate(String targetId, double measuredReading, double factorPct) {
        Objects.requireNonNull(targetId, "targetId must not be null");
        if (targetId.isBlank()) {
            throw new IllegalArgumentException("targetId must not be blank");
        }
        if (!Double.isFinite(measuredReading) || measuredReading < 0.0 || factorPct < -50.0) {
            throw new IllegalArgumentException("Invalid threshold input for GridFrequencyHz");
        }
        double adjusted = Math.round((measuredReading * (1.0 + factorPct / 100.0)) * 100.0) / 100.0;
        boolean ok = adjusted >= 49.7 && adjusted <= 50.3;
        double delta = Math.round((50.3 - adjusted) * 100.0) / 100.0;
        return new GridFrequencyHzVerdict(targetId.trim(), adjusted, ok, delta, "Hz");
    }
}
