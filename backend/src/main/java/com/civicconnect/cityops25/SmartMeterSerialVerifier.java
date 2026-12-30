package com.civicconnect.cityops25;

public final class SmartMeterSerialVerifier {
    public boolean isValidSerial(String serial) {
        if (serial == null || !serial.matches("^\\d{10,14}$")) return false;
        int sum = 0;
        boolean dbl = false;
        for (int i = serial.length() - 1; i >= 0; i--) {
            int d = serial.charAt(i) - '0';
            if (dbl) {
                d *= 2;
                if (d > 9) d -= 9;
            }
            sum += d;
            dbl = !dbl;
        }
        return sum % 10 == 0;
    }
}
