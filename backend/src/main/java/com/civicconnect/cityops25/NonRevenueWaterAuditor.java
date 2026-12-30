package com.civicconnect.cityops25;

public final class NonRevenueWaterAuditor {
    public record NrwReport(double lossPct, boolean leakInvestigationRequired) {}

    public NrwReport analyze(double systemInputKl, double billedAuthorizedKl) {
        if (systemInputKl <= 0 || billedAuthorizedKl < 0 || billedAuthorizedKl > systemInputKl) {
            throw new IllegalArgumentException("Invalid DMA flow totals");
        }
        double lossPct = Math.round(((systemInputKl - billedAuthorizedKl) / systemInputKl) * 10000.0) / 100.0;
        return new NrwReport(lossPct, lossPct > 20.0);
    }
}
