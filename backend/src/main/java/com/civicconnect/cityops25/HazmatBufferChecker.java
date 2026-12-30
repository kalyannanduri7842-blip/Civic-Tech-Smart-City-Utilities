package com.civicconnect.cityops25;

public final class HazmatBufferChecker {
    public boolean insideEvacuationZone(double lat, double lng, double incidentLat, double incidentLng, double bufferKm) {
        if (Math.abs(lat) > 90 || Math.abs(lng) > 180 || bufferKm <= 0) return false;
        double dLat = Math.toRadians(lat - incidentLat);
        double dLng = Math.toRadians(lng - incidentLng);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
            + Math.cos(Math.toRadians(incidentLat)) * Math.cos(Math.toRadians(lat)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
        double km = 6371.0 * 2.0 * Math.atan2(Math.sqrt(a), Math.sqrt(1.0 - a));
        return km <= bufferKm;
    }
}
