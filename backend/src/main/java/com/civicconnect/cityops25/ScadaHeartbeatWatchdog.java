package com.civicconnect.cityops25;

public final class ScadaHeartbeatWatchdog {
    public String checkLiveness(long lastSeenEpochSec, long nowEpochSec) {
        if (nowEpochSec < lastSeenEpochSec) return "CLOCK_SKEW_WARN";
        long age = nowEpochSec - lastSeenEpochSec;
        if (age > 300L) return "OFFLINE";
        if (age > 90L) return "DELAYED";
        return "ONLINE";
    }
}
