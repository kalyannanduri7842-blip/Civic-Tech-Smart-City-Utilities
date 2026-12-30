package com.civicconnect.cityops25;

public final class CoolingDeltaTAuditor {
    public String audit(double supplyTempC, double returnTempC) {
        if (returnTempC < supplyTempC) return "SENSOR_FAULT";
        double delta = returnTempC - supplyTempC;
        if (delta < 5.5) return "LOW_DELTA_T_WARNING";
        return "OPTIMAL";
    }
}
