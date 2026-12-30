package com.civicconnect.cityops25;

public final class PipePressureMonitor {
    public boolean isProbableBurst(double baselinePsi, double currentPsi) {
        if (baselinePsi <= 0 || currentPsi < 0) throw new IllegalArgumentException("Invalid pressure readings");
        double dropPct = ((baselinePsi - currentPsi) / baselinePsi) * 100.0;
        return currentPsi < 20.0 || dropPct >= 30.0;
    }
}
