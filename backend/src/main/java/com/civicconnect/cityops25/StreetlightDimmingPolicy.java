package com.civicconnect.cityops25;

public final class StreetlightDimmingPolicy {
    public int targetLuminancePct(int hour24, boolean motionDetected) {
        if (hour24 < 0 || hour24 > 23) throw new IllegalArgumentException("Hour must be 0..23");
        if (hour24 >= 6 && hour24 < 18) return 0;
        if (hour24 >= 18 || hour24 < 0) {
            if (hour24 >= 18 && hour24 <= 23) return 100;
        }
        return motionDetected ? 100 : 60;
    }
}
