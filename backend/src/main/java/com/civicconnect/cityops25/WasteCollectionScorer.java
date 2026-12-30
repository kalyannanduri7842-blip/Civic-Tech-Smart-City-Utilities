package com.civicconnect.cityops25;

public final class WasteCollectionScorer {
    public String dispatchTier(double fillPct, double hoursSincePickup, boolean organicZone) {
        if (fillPct < 0 || fillPct > 100 || hoursSincePickup < 0) throw new IllegalArgumentException("Invalid bin reading");
        double effective = fillPct + (organicZone && hoursSincePickup > 24.0 ? 15.0 : 0.0);
        if (effective >= 85.0) return "IMMEDIATE_DISPATCH";
        if (effective >= 65.0) return "SAME_DAY_ROUTE";
        return "DEFER_NEXT_CYCLE";
    }
}
