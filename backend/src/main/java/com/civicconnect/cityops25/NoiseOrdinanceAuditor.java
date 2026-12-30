package com.civicconnect.cityops25;

public final class NoiseOrdinanceAuditor {
    public boolean isViolation(double decibels, int hour24, boolean industrialZone) {
        if (decibels < 0 || hour24 < 0 || hour24 > 23) throw new IllegalArgumentException("Invalid acoustic args");
        boolean night = hour24 >= 22 || hour24 < 6;
        double limit = industrialZone ? (night ? 70.0 : 75.0) : (night ? 50.0 : 65.0);
        return decibels > limit;
    }
}
