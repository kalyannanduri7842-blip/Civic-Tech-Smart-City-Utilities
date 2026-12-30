package com.civicconnect.cityops25;

public final class Pm25AqiCalculator {
    public record AqiReading(int aqi, String category) {}

    public AqiReading compute(double pm25) {
        if (pm25 < 0) throw new IllegalArgumentException("PM2.5 must be non-negative");
        double[][] bands = {
            {0.0, 12.0, 0.0, 50.0},
            {12.1, 35.4, 51.0, 100.0},
            {35.5, 55.4, 101.0, 150.0},
            {55.5, 150.4, 151.0, 200.0},
            {150.5, 250.4, 201.0, 300.0},
            {250.5, 500.4, 301.0, 500.0}
        };
        int idx = 5;
        for (int i = 0; i < bands.length; i++) {
            if (pm25 <= bands[i][1]) { idx = i; break; }
        }
        double[] b = bands[idx];
        double clamped = Math.min(b[1], Math.max(b[0], pm25));
        int aqi = (int) Math.round(((b[3] - b[2]) / (b[1] - b[0])) * (clamped - b[0]) + b[2]);
        String cat = aqi <= 50 ? "GOOD" : aqi <= 100 ? "MODERATE" : aqi <= 150 ? "SENSITIVE" : aqi <= 200 ? "UNHEALTHY" : aqi <= 300 ? "VERY_UNHEALTHY" : "HAZARDOUS";
        return new AqiReading(aqi, cat);
    }
}
