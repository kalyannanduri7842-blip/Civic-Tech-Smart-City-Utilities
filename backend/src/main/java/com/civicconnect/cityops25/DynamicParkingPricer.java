package com.civicconnect.cityops25;

public final class DynamicParkingPricer {
    public double hourlyRate(double baseRate, double occupancyPct) {
        if (baseRate < 0 || occupancyPct < 0 || occupancyPct > 100) throw new IllegalArgumentException("Invalid parking args");
        double mult = occupancyPct >= 92.0 ? 2.0 : occupancyPct >= 80.0 ? 1.5 : occupancyPct < 40.0 ? 0.8 : 1.0;
        return Math.round(baseRate * mult * 100.0) / 100.0;
    }
}
