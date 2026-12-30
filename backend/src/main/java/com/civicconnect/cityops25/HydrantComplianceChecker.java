package com.civicconnect.cityops25;

public final class HydrantComplianceChecker {
    public String assess(double staticPsi, double flowGpm, boolean valveOperable) {
        if (staticPsi < 0 || flowGpm < 0) throw new IllegalArgumentException("Invalid hydrant measurement");
        if (!valveOperable || staticPsi < 20.0) return "OUT_OF_SERVICE";
        if (staticPsi >= 50.0 && flowGpm >= 1000.0) return "NFPA_PASS";
        return "LOW_FLOW";
    }
}
