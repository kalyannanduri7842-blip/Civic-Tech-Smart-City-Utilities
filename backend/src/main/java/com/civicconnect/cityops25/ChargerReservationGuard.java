package com.civicconnect.cityops25;

public final class ChargerReservationGuard {
    public boolean shouldAutoRelease(int minutesSinceReserved, boolean vehiclePluggedIn) {
        if (minutesSinceReserved < 0) return false;
        return !vehiclePluggedIn && minutesSinceReserved >= 15;
    }
}
