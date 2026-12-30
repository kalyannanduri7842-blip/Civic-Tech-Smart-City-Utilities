package com.civicconnect.cityops25;

import java.util.Map;
import java.util.Set;

public final class UtilityWorkOrderFsm {
    private static final Map<String, Set<String>> GRAPH = Map.of(
        "ISSUED", Set.of("EN_ROUTE", "CANCELLED"),
        "EN_ROUTE", Set.of("ON_SITE", "CANCELLED"),
        "ON_SITE", Set.of("VERIFIED", "ESCALATED"),
        "VERIFIED", Set.of("CLOSED"),
        "ESCALATED", Set.of("ON_SITE", "CLOSED"),
        "CLOSED", Set.of(),
        "CANCELLED", Set.of()
    );

    public boolean canMove(String from, String to) {
        if (from == null || to == null) return false;
        Set<String> allowed = GRAPH.get(from.trim().toUpperCase());
        return allowed != null && allowed.contains(to.trim().toUpperCase());
    }
}
