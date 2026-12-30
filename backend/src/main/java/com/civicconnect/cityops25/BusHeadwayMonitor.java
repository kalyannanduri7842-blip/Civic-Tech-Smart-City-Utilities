package com.civicconnect.cityops25;

public final class BusHeadwayMonitor {
    public String assessSpacing(double actualGapMin, double scheduledHeadwayMin) {
        if (actualGapMin < 0 || scheduledHeadwayMin <= 0) throw new IllegalArgumentException("Invalid headway gap");
        double ratio = actualGapMin / scheduledHeadwayMin;
        if (ratio < 0.40) return "BUNCHING_ALERT";
        if (ratio > 1.60) return "SERVICE_GAP_ALERT";
        return "ON_HEADWAY";
    }
}
