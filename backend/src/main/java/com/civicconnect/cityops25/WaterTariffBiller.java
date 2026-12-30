package com.civicconnect.cityops25;

public final class WaterTariffBiller {
    public double billKiloliters(double kl) {
        if (kl < 0) throw new IllegalArgumentException("Consumption cannot be negative");
        double total = 0.0;
        if (kl > 25.0) {
            total += (kl - 25.0) * 15.0;
            kl = 25.0;
        }
        if (kl > 10.0) {
            total += (kl - 10.0) * 8.5;
            kl = 10.0;
        }
        total += kl * 4.0;
        return Math.round(total * 100.0) / 100.0;
    }
}
