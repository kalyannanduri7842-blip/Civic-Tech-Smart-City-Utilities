package com.civicconnect.cityops25;

public final class FeederReliabilityCalculator {
    public record ReliabilityMetrics(double saidiMinutes, double saifiEvents) {}

    public ReliabilityMetrics compute(int totalCustomers, int customerInterruptions, double customerMinutesLost) {
        if (totalCustomers <= 0 || customerInterruptions < 0 || customerMinutesLost < 0) {
            throw new IllegalArgumentException("Invalid outage counters");
        }
        double saidi = Math.round((customerMinutesLost / totalCustomers) * 100.0) / 100.0;
        double saifi = Math.round(((double) customerInterruptions / totalCustomers) * 1000.0) / 1000.0;
        return new ReliabilityMetrics(saidi, saifi);
    }
}
