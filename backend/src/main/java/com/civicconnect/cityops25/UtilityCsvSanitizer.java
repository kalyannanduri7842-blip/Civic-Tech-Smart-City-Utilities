package com.civicconnect.cityops25;

public final class UtilityCsvSanitizer {
    public String escape(String cell) {
        if (cell == null) return "\"\"";
        String val = cell;
        if (!val.isEmpty() && "=+-@\t\r".indexOf(val.charAt(0)) >= 0) val = "'" + val;
        return "\"" + val.replace("\"", "\"\"") + "\"";
    }
}
