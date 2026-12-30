package com.civicconnect.cityops25;

public final class RainwaterHarvestEstimator {
    public record CaptureEstimate(double potentialLiters, double capturedLiters, double overflowLiters) {}

    public CaptureEstimate estimate(double roofAreaSqm, double rainfallMm, double runoffCoeff, double tankCapacityLiters) {
        if (roofAreaSqm <= 0 || rainfallMm < 0 || runoffCoeff <= 0 || runoffCoeff > 1.0 || tankCapacityLiters <= 0) {
            throw new IllegalArgumentException("Invalid catchment parameters");
        }
        double potential = Math.round(roofAreaSqm * rainfallMm * runoffCoeff * 100.0) / 100.0;
        double captured = Math.min(tankCapacityLiters, potential);
        return new CaptureEstimate(potential, captured, Math.round((potential - captured) * 100.0) / 100.0);
    }
}
