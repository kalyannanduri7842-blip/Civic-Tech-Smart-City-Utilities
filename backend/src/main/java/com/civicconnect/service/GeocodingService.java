package com.civicconnect.service;

import com.civicconnect.dto.CivicDtos.GeocodeResultDto;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class GeocodingService {

    private final String baseUrl;
    private final String userAgent;
    private final RestTemplate rest = new RestTemplate();
    private final AtomicLong lastRequestMs = new AtomicLong(0);

    public GeocodingService(
        @Value("${civicconnect.geocoding.provider-url:https://nominatim.openstreetmap.org}") String baseUrl,
        @Value("${civicconnect.geocoding.user-agent:CivicConnectSmartCity/1.0}") String userAgent
    ) {
        this.baseUrl = baseUrl;
        this.userAgent = userAgent;
    }

    public List<GeocodeResultDto> search(String query) {
        if (query == null || query.trim().length() < 2) {
            return List.of();
        }
        throttleNominatim();
        try {
            String url = UriComponentsBuilder.fromUriString(baseUrl + "/search")
                .queryParam("q", query.trim())
                .queryParam("format", "jsonv2")
                .queryParam("addressdetails", "1")
                .queryParam("limit", "6")
                .build()
                .toUriString();
            HttpHeaders headers = new HttpHeaders();
            headers.set("User-Agent", userAgent);
            ResponseEntity<JsonNode> resp = rest.exchange(url, HttpMethod.GET, new HttpEntity<>(headers), JsonNode.class);
            JsonNode body = resp.getBody();
            List<GeocodeResultDto> results = new ArrayList<>();
            if (body != null && body.isArray()) {
                for (JsonNode n : body) {
                    JsonNode addr = n.path("address");
                    String city = firstNonEmpty(addr.path("city").asText(""), addr.path("town").asText(""),
                        addr.path("state_district").asText(""), "Metro City");
                    String hood = firstNonEmpty(addr.path("suburb").asText(""), addr.path("neighbourhood").asText(""),
                        addr.path("road").asText(""), city);
                    results.add(new GeocodeResultDto(
                        n.path("display_name").asText(query),
                        n.path("lat").asDouble(),
                        n.path("lon").asDouble(),
                        city,
                        hood
                    ));
                }
            }
            return results;
        } catch (Exception ex) {
            return List.of();
        }
    }

    public GeocodeResultDto reverse(double lat, double lon) {
        throttleNominatim();
        try {
            String url = UriComponentsBuilder.fromUriString(baseUrl + "/reverse")
                .queryParam("lat", lat)
                .queryParam("lon", lon)
                .queryParam("format", "jsonv2")
                .queryParam("addressdetails", "1")
                .build()
                .toUriString();
            HttpHeaders headers = new HttpHeaders();
            headers.set("User-Agent", userAgent);
            ResponseEntity<JsonNode> resp = rest.exchange(url, HttpMethod.GET, new HttpEntity<>(headers), JsonNode.class);
            JsonNode n = resp.getBody();
            if (n != null && !n.path("display_name").asText("").isBlank()) {
                JsonNode addr = n.path("address");
                String city = firstNonEmpty(addr.path("city").asText(""), addr.path("town").asText(""),
                    addr.path("state_district").asText(""), "Bengaluru");
                String hood = firstNonEmpty(addr.path("suburb").asText(""), addr.path("neighbourhood").asText(""),
                    addr.path("road").asText(""), "Central Ward");
                return new GeocodeResultDto(n.path("display_name").asText(), lat, lon, city, hood);
            }
        } catch (Exception ignored) {
            // Fall through to coordinate label if external Nominatim is offline/rate-limited
        }
        String fallback = String.format("Pinned Location (%.5f, %.5f)", lat, lon);
        return new GeocodeResultDto(fallback, lat, lon, "Bengaluru", "Central Ward");
    }

    private void throttleNominatim() {
        long now = System.currentTimeMillis();
        long prev = lastRequestMs.get();
        if (now - prev < 1000) {
            lastRequestMs.compareAndSet(prev, now);
        } else {
            lastRequestMs.set(now);
        }
    }

    private String firstNonEmpty(String... vals) {
        for (String v : vals) {
            if (v != null && !v.isBlank()) return v;
        }
        return "";
    }
}
