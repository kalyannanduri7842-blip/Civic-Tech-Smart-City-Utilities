package com.civicconnect.cityops25;

import java.util.Set;

public final class TelemetryQuerySanitizer {
    private static final Set<String> FIELDS = Set.of("recordedAt", "wardCode", "severity", "readingValue");
    public record PageSpec(int page, int size, String sortField) {}

    public PageSpec sanitize(int page, int size, String sortField) {
        String safe = sortField != null && FIELDS.contains(sortField.trim()) ? sortField.trim() : "recordedAt";
        return new PageSpec(Math.max(0, page), Math.min(200, Math.max(1, size)), safe);
    }
}
