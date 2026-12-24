package com.civicconnect;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CivicConnectIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper mapper;

    private byte[] createTestPng() throws Exception {
        BufferedImage img = new BufferedImage(32, 32, BufferedImage.TYPE_INT_RGB);
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        ImageIO.write(img, "png", bos);
        return bos.toByteArray();
    }

    private String extractToken(MvcResult res) throws Exception {
        JsonNode root = mapper.readTree(res.getResponse().getContentAsString());
        return root.path("data").path("accessToken").asText();
    }

    @Test
    void publicSummaryAndPrivacyGuard() throws Exception {
        MvcResult res = mockMvc.perform(get("/api/v1/public/summary"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data.totalReported").isNumber())
            .andReturn();

        String body = res.getResponse().getContentAsString();
        assertThat(body).contains("Indiranagar");
        assertThat(body).doesNotContain("citizen@civicconnect.demo");
        assertThat(body).doesNotContain("+91 98450");
    }

    @Test
    void citizenCannotAccessAdminAndAdminLoginRejectsCitizen() throws Exception {
        MvcResult citizenRes = mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of(
                    "email", "citizen@civicconnect.demo",
                    "password", "Citizen@2026"
                ))))
            .andExpect(status().isOk())
            .andReturn();
        String citizenJwt = extractToken(citizenRes);

        mockMvc.perform(get("/api/v1/admin/analytics")
                .header("Authorization", "Bearer " + citizenJwt))
            .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/v1/auth/admin/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of(
                    "email", "citizen@civicconnect.demo",
                    "password", "Citizen@2026"
                ))))
            .andExpect(status().isForbidden());
    }

    @Test
    void fullEndToEndPotholeStreetlightAndWaterLeakWorkflow() throws Exception {
        // 1. Register a brand new citizen
        String email = "rahul.tester" + System.currentTimeMillis() + "@example.com";
        MvcResult regRes = mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of(
                    "fullName", "Rahul Sharma",
                    "email", email,
                    "mobileNumber", "+91 99001 44556",
                    "password", "StrongPass@123",
                    "confirmPassword", "StrongPass@123",
                    "city", "Bengaluru",
                    "neighborhood", "Whitefield"
                ))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.data.user.role").value("CITIZEN"))
            .andReturn();
        String citizenToken = extractToken(regRes);

        // 2. Upload issue photo
        MockMultipartFile file = new MockMultipartFile("files", "pothole.png", "image/png", createTestPng());
        MvcResult uploadRes = mockMvc.perform(multipart("/api/v1/citizen/issues/photos")
                .file(file)
                .header("Authorization", "Bearer " + citizenToken))
            .andExpect(status().isCreated())
            .andReturn();
        long photoFileId = mapper.readTree(uploadRes.getResponse().getContentAsString())
            .path("data").get(0).path("id").asLong();

        // 3. Submit pothole complaint with map coordinates
        MvcResult createRes = mockMvc.perform(post("/api/v1/citizen/issues")
                .header("Authorization", "Bearer " + citizenToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.ofEntries(
                    Map.entry("categoryId", 1),
                    Map.entry("title", "Severe pothole near ITPL Main Gate"),
                    Map.entry("description", "Large crater across the left lane causing traffic bottlenecks."),
                    Map.entry("priority", "HIGH"),
                    Map.entry("latitude", 12.9855123),
                    Map.entry("longitude", 77.7364210),
                    Map.entry("address", "ITPL Main Road, Whitefield"),
                    Map.entry("neighborhood", "Whitefield"),
                    Map.entry("city", "Bengaluru"),
                    Map.entry("landmark", "Near Park Square Mall"),
                    Map.entry("photoFileIds", java.util.List.of(photoFileId))
                ))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.data.status").value("SUBMITTED"))
            .andReturn();
        long issueId = mapper.readTree(createRes.getResponse().getContentAsString()).path("data").path("id").asLong();

        // Duplicate guard check
        mockMvc.perform(post("/api/v1/citizen/issues")
                .header("Authorization", "Bearer " + citizenToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.ofEntries(
                    Map.entry("categoryId", 1),
                    Map.entry("title", "Severe pothole near ITPL Main Gate"),
                    Map.entry("description", "Duplicate click retry check."),
                    Map.entry("priority", "HIGH"),
                    Map.entry("latitude", 12.9855123),
                    Map.entry("longitude", 77.7364210),
                    Map.entry("address", "ITPL Main Road, Whitefield"),
                    Map.entry("neighborhood", "Whitefield"),
                    Map.entry("city", "Bengaluru")
                ))))
            .andExpect(status().isConflict());

        // 4. Verify issue appears on public map API
        MvcResult mapRes = mockMvc.perform(get("/api/v1/public/issues?q=ITPL"))
            .andExpect(status().isOk())
            .andReturn();
        assertThat(mapRes.getResponse().getContentAsString()).contains("Severe pothole near ITPL Main Gate");

        // 5. Admin logs in via /auth/admin/login
        MvcResult adminRes = mockMvc.perform(post("/api/v1/auth/admin/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of(
                    "email", "admin@civicconnect.gov.demo",
                    "password", "CivicAdmin@2026"
                ))))
            .andExpect(status().isOk())
            .andReturn();
        String adminToken = extractToken(adminRes);

        // 6. Admin verifies -> assigns Roads department -> IN_PROGRESS -> RESOLVED
        mockMvc.perform(patch("/api/v1/admin/issues/" + issueId + "/status")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of(
                    "status", "VERIFIED",
                    "publicRemarks", "Location verified on GIS map."
                ))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.status").value("VERIFIED"));

        mockMvc.perform(post("/api/v1/admin/issues/" + issueId + "/assign-department")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of(
                    "departmentId", 1,
                    "publicRemarks", "Assigned to Roads and Transportation squad."
                ))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.status").value("ASSIGNED"));

        mockMvc.perform(patch("/api/v1/admin/issues/" + issueId + "/status")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of(
                    "status", "IN_PROGRESS",
                    "publicRemarks", "Asphalt crew working on site."
                ))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.status").value("IN_PROGRESS"));

        mockMvc.perform(patch("/api/v1/admin/issues/" + issueId + "/status")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of(
                    "status", "RESOLVED",
                    "publicRemarks", "Pothole resurfaced and inspected."
                ))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.status").value("RESOLVED"))
            .andExpect(jsonPath("$.data.statusHistory.length()").value(5));

        // 7. Citizen receives notifications & submits rating feedback (single submission enforced)
        MvcResult notifRes = mockMvc.perform(get("/api/v1/notifications")
                .header("Authorization", "Bearer " + citizenToken))
            .andExpect(status().isOk())
            .andReturn();
        assertThat(notifRes.getResponse().getContentAsString()).contains("Status Updated");

        mockMvc.perform(post("/api/v1/citizen/issues/" + issueId + "/feedback")
                .header("Authorization", "Bearer " + citizenToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of(
                    "confirmedResolved", true,
                    "rating", 5,
                    "feedbackText", "Smoothly repaired!"
                ))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.data.rating").value(5));

        mockMvc.perform(post("/api/v1/citizen/issues/" + issueId + "/feedback")
                .header("Authorization", "Bearer " + citizenToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of(
                    "confirmedResolved", true,
                    "rating", 4
                ))))
            .andExpect(status().isConflict());

        // 8. Also test Streetlight and Water Leakage complaints
        mockMvc.perform(post("/api/v1/citizen/issues")
                .header("Authorization", "Bearer " + citizenToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.ofEntries(
                    Map.entry("categoryId", 2),
                    Map.entry("title", "Broken streetlight outside school gate"),
                    Map.entry("description", "Streetlight pole lamp completely dead causing dark crossing."),
                    Map.entry("priority", "MEDIUM"),
                    Map.entry("latitude", 12.9791000),
                    Map.entry("longitude", 77.7212000),
                    Map.entry("address", "Hoodi Main Road, Whitefield"),
                    Map.entry("neighborhood", "Whitefield"),
                    Map.entry("city", "Bengaluru")
                ))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.data.categorySlug").value("streetlights"));

        mockMvc.perform(post("/api/v1/citizen/issues")
                .header("Authorization", "Bearer " + citizenToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.ofEntries(
                    Map.entry("categoryId", 3),
                    Map.entry("title", "Major water pipeline leak near junction"),
                    Map.entry("description", "Continuous high-pressure water leak wasting drinking water on road."),
                    Map.entry("priority", "CRITICAL"),
                    Map.entry("latitude", 12.9692000),
                    Map.entry("longitude", 77.7498000),
                    Map.entry("address", "Varthur Road, Bengaluru"),
                    Map.entry("neighborhood", "Whitefield"),
                    Map.entry("city", "Bengaluru")
                ))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.data.categorySlug").value("water-leakage"));

        // 9. Contact Us persistence & Admin message update
        MvcResult contactRes = mockMvc.perform(post("/api/v1/public/contact")
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of(
                    "name", "Rahul Sharma",
                    "email", email,
                    "subject", "Ward boundary question",
                    "message", "Please verify Whitefield ward boundary alignment on the map."
                ))))
            .andExpect(status().isCreated())
            .andReturn();
        long msgId = mapper.readTree(contactRes.getResponse().getContentAsString()).path("data").path("id").asLong();

        mockMvc.perform(patch("/api/v1/admin/contact-messages/" + msgId)
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of(
                    "status", "RESOLVED",
                    "adminReply", "Ward map aligned in GIS portal."
                ))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.status").value("RESOLVED"));
    }
}
