package com.civicconnect.cityops25;

public final class TimeOfUseChargingTariff {
    public double priceKwh(int hour24, double kwh) {
        if (hour24 < 0 || hour24 > 23 || kwh < 0) throw new IllegalArgumentException("Invalid TOU params");
        double rate = (hour24 >= 17 && hour24 < 21) ? 11.5 : (hour24 >= 22 || hour24 < 6) ? 4.2 : 7.0;
        return Math.round(kwh * rate * 100.0) / 100.0;
    }
}
