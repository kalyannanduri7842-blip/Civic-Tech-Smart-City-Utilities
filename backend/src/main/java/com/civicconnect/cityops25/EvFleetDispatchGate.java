package com.civicconnect.cityops25;

public final class EvFleetDispatchGate {
    public boolean canCompleteRoute(double socPct, double batteryKwh, double routeKm, double kwhPerKm) {
        if (socPct < 0 || socPct > 100 || batteryKwh <= 0 || routeKm < 0 || kwhPerKm <= 0) {
            throw new IllegalArgumentException("Invalid EV route inputs");
        }
        double availableKwh = (socPct / 100.0) * batteryKwh;
        double requiredWithReserve = (routeKm * kwhPerKm) * 1.15;
        return availableKwh >= requiredWithReserve;
    }
}
