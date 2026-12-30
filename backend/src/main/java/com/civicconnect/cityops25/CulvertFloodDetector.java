package com.civicconnect.cityops25;

public final class CulvertFloodDetector {
    public String evaluateDepth(double waterDepthCm, double culvertHeightCm) {
        if (waterDepthCm < 0 || culvertHeightCm <= 0) throw new IllegalArgumentException("Invalid culvert readings");
        double ratio = waterDepthCm / culvertHeightCm;
        if (ratio >= 0.90) return "FLASH_FLOOD_EMERGENCY";
        if (ratio >= 0.75) return "SURCHARGE_WARNING";
        if (ratio >= 0.50) return "WATCH";
        return "NORMAL";
    }
}
