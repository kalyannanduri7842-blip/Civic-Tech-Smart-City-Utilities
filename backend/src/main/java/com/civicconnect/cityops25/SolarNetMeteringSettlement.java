package com.civicconnect.cityops25;

public final class SolarNetMeteringSettlement {
    public record NetResult(double netImportKwh, double creditCarryoverKwh, double amountDue) {}

    public NetResult settle(double importedKwh, double exportedKwh, double retailRate, double feedInRate) {
        if (importedKwh < 0 || exportedKwh < 0 || retailRate < 0 || feedInRate < 0) {
            throw new IllegalArgumentException("Invalid solar metering values");
        }
        double net = importedKwh - exportedKwh;
        if (net >= 0) return new NetResult(net, 0.0, Math.round(net * retailRate * 100.0) / 100.0);
        double surplus = -net;
        return new NetResult(0.0, Math.round(surplus * 100.0) / 100.0, -Math.round(surplus * feedInRate * 100.0) / 100.0);
    }
}
