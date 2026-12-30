package com.civicconnect.cityops25;

public final class TransformerThermalGuard {
    public String checkStatus(double oilTempCelsius, double loadPct) {
        if (loadPct < 0) throw new IllegalArgumentException("loadPct cannot be negative");
        if (oilTempCelsius >= 95.0 || loadPct >= 110.0) return "EMERGENCY_SHED";
        if (oilTempCelsius >= 80.0 || loadPct >= 90.0) return "COOLING_FAN_BOOST";
        return "NOMINAL";
    }
}
