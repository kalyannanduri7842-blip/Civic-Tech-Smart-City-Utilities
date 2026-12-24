package com.civicconnect.seed;

import com.civicconnect.dto.CivicDtos.*;
import com.civicconnect.entity.IdentityEntities.*;
import com.civicconnect.repository.CivicRepositories.*;
import com.civicconnect.service.IssueWorkflowService;
import com.civicconnect.service.MunicipalityOpsService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Component
public class CivicDataSeeder implements CommandLineRunner {

    private static final String DEV_ADMIN_PWD = "CivicAdmin@2026";
    private static final String DEV_CITIZEN_PWD = "Citizen@2026";

    private final RoleRepository roleRepo;
    private final UserRepository userRepo;
    private final CitizenProfileRepository profileRepo;
    private final IssueCategoryRepository catRepo;
    private final DepartmentRepository deptRepo;
    private final IssueRepository issueRepo;
    private final UploadedFileRepository fileRepo;
    private final IssueWorkflowService issueService;
    private final MunicipalityOpsService opsService;
    private final PasswordEncoder encoder;
    private final Environment env;
    private final Path storageRoot;
    private final String adminEmail;
    private final String adminPassword;
    private final boolean resetAdmin;

    public CivicDataSeeder(
        RoleRepository roleRepo,
        UserRepository userRepo,
        CitizenProfileRepository profileRepo,
        IssueCategoryRepository catRepo,
        DepartmentRepository deptRepo,
        IssueRepository issueRepo,
        UploadedFileRepository fileRepo,
        IssueWorkflowService issueService,
        MunicipalityOpsService opsService,
        PasswordEncoder encoder,
        Environment env,
        @Value("${civicconnect.storage-root:./storage}") String storageRoot,
        @Value("${civicconnect.admin.email:admin@civicconnect.gov.demo}") String adminEmail,
        @Value("${civicconnect.admin.password:}") String adminPassword,
        @Value("${civicconnect.admin.reset-on-startup:false}") boolean resetAdmin
    ) {
        this.roleRepo = roleRepo;
        this.userRepo = userRepo;
        this.profileRepo = profileRepo;
        this.catRepo = catRepo;
        this.deptRepo = deptRepo;
        this.issueRepo = issueRepo;
        this.fileRepo = fileRepo;
        this.issueService = issueService;
        this.opsService = opsService;
        this.encoder = encoder;
        this.env = env;
        this.storageRoot = Paths.get(storageRoot).toAbsolutePath().normalize();
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
        this.resetAdmin = resetAdmin;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        RoleEntity citizenRole = roleRepo.findByName("CITIZEN").orElseThrow();
        RoleEntity adminRole = roleRepo.findByName("ADMIN").orElseThrow();

        UserEntity admin = ensureAdminAccount(adminRole);
        if (issueRepo.count() > 0 || admin == null) {
            return;
        }

        UserEntity citizen = userRepo.findByEmailIgnoreCase("citizen@civicconnect.demo").orElseGet(() -> {
            UserEntity c = new UserEntity();
            c.setRole(citizenRole);
            c.setFullName("Ananya Rao");
            c.setEmail("citizen@civicconnect.demo");
            c.setMobileNumber("+91 98450 22334");
            c.setPasswordHash(encoder.encode(DEV_CITIZEN_PWD));
            c.setCity("Bengaluru");
            c.setNeighborhood("Indiranagar");
            c.setActive(true);
            c.setEmailVerified(true);
            return userRepo.save(c);
        });

        if (profileRepo.findByUserId(citizen.getId()).isEmpty()) {
            CitizenProfileEntity cp = new CitizenProfileEntity();
            cp.setUserId(citizen.getId());
            cp.setPreferredCity("Bengaluru");
            cp.setPreferredNeighborhood("Indiranagar");
            cp.setAddressLine("100 Feet Road Ward 80");
            cp.setBio("Active neighborhood volunteer tracking road & water utility repairs.");
            cp.setAlertsEnabled(true);
            profileRepo.save(cp);
        }

        Long catRoad = catRepo.findBySlug("roads-potholes").orElseThrow().getId();
        Long catLight = catRepo.findBySlug("streetlights").orElseThrow().getId();
        Long catWater = catRepo.findBySlug("water-leakage").orElseThrow().getId();
        Long catGarbage = catRepo.findBySlug("garbage-sanitation").orElseThrow().getId();
        Long catDrain = catRepo.findBySlug("drainage-sewage").orElseThrow().getId();
        Long catSignal = catRepo.findBySlug("traffic-signals").orElseThrow().getId();

        Long deptRoads = deptRepo.findByCodeIgnoreCase("ROADS").orElseThrow().getId();
        Long deptLight = deptRepo.findByCodeIgnoreCase("LIGHTING").orElseThrow().getId();
        Long deptWater = deptRepo.findByCodeIgnoreCase("WATER").orElseThrow().getId();
        Long deptDrain = deptRepo.findByCodeIgnoreCase("DRAINAGE").orElseThrow().getId();

        Long p1 = createSamplePhoto(citizen.getId(), "Road Pothole - 12th Main", new Color(234, 88, 12));
        Long p2 = createSamplePhoto(citizen.getId(), "Dark Streetlight Pole #42", new Color(217, 119, 6));
        Long p3 = createSamplePhoto(citizen.getId(), "Water Main Leak - Jayanagar", new Color(2, 132, 199));
        Long p4 = createSamplePhoto(citizen.getId(), "Garbage Overflow - HSR Sector 2", new Color(101, 163, 13));
        Long p5 = createSamplePhoto(citizen.getId(), "Blocked Storm Drain - Malleswaram", new Color(124, 58, 237));
        Long p6 = createSamplePhoto(citizen.getId(), "Traffic Signal Timing Fault", new Color(220, 38, 38));

        var i1 = issueService.createIssue(citizen.getEmail(), new IssueCreateRequest(
            catRoad, "Deep pothole cluster near 12th Main Junction",
            "Two overlapping potholes near the bus bay are causing two-wheeler skids during evening traffic.",
            "HIGH", new BigDecimal("12.9718910"), new BigDecimal("77.6411540"),
            "12th Main Road, HAL 2nd Stage, Indiranagar", "Indiranagar", "Bengaluru",
            "Opposite Metro Pillar 88", List.of(p1), "seed-1"
        ));
        issueService.adminUpdateStatus(admin.getEmail(), i1.id(), new AdminVerifyOrStatusRequest(
            "VERIFIED", null, "HIGH", "Verified road hazard report.", null
        ));
        issueService.adminAssignDepartment(admin.getEmail(), i1.id(), new AssignDepartmentRequest(
            deptRoads, "Assigned to Roads & Transportation crew.", "Crew unit R-04"
        ));
        issueService.adminUpdateStatus(admin.getEmail(), i1.id(), new AdminVerifyOrStatusRequest(
            "IN_PROGRESS", deptRoads, "HIGH",
            "Cold-mix patching crew dispatched to 12th Main Junction.", "Work underway"
        ));

        var i2 = issueService.createIssue(citizen.getEmail(), new IssueCreateRequest(
            catLight, "Three consecutive LED streetlights out on 80 Feet Road",
            "Streetlight feeder pole #42 through #44 remain unlit after 7 PM, creating a dark pedestrian stretch.",
            "MEDIUM", new BigDecimal("12.9352240"), new BigDecimal("77.6244810"),
            "80 Feet Road, 4th Block, Koramangala", "Koramangala", "Bengaluru",
            "Near Sony World Signal", List.of(p2), "seed-2"
        ));
        issueService.adminUpdateStatus(admin.getEmail(), i2.id(), new AdminVerifyOrStatusRequest(
            "VERIFIED", null, "MEDIUM", "Verified dark corridor report.", null
        ));
        issueService.adminAssignDepartment(admin.getEmail(), i2.id(), new AssignDepartmentRequest(
            deptLight, "Assigned to Electricity & Streetlights.", "Crew unit L-02"
        ));
        issueService.adminUpdateStatus(admin.getEmail(), i2.id(), new AdminVerifyOrStatusRequest(
            "IN_PROGRESS", deptLight, "MEDIUM", "Technician inspecting feeder relay.", null
        ));
        issueService.adminUpdateStatus(admin.getEmail(), i2.id(), new AdminVerifyOrStatusRequest(
            "RESOLVED", deptLight, "MEDIUM",
            "Replaced faulty timer relay and restored all 3 LED fixtures.", "Tested voltage 230V OK"
        ));
        issueService.submitFeedback(citizen.getEmail(), i2.id(), new FeedbackRequest(
            true, 5, "Lights came back on the same evening — quick turnaround!"
        ));

        var i3 = issueService.createIssue(citizen.getEmail(), new IssueCreateRequest(
            catWater, "Pressurized potable water pipe leak flooding footpath",
            "Continuous clean water leakage seeping through the valve chamber since morning.",
            "CRITICAL", new BigDecimal("12.9250070"), new BigDecimal("77.5938030"),
            "11th Main Road, 4th Block, Jayanagar", "Jayanagar", "Bengaluru",
            "Beside Jayanagar Shopping Complex", List.of(p3), "seed-3"
        ));
        issueService.adminUpdateStatus(admin.getEmail(), i3.id(), new AdminVerifyOrStatusRequest(
            "ASSIGNED", deptWater, "CRITICAL",
            "Emergency valve isolation team notified.", "Priority dispatch"
        ));

        issueService.createIssue(citizen.getEmail(), new IssueCreateRequest(
            catGarbage, "Overflowing community compactor bin at Sector 2 corner",
            "Waste collection skip has been overflowing for 48 hours near the morning market lane.",
            "MEDIUM", new BigDecimal("12.9121180"), new BigDecimal("77.6445540"),
            "27th Main Road, Sector 2, HSR Layout", "HSR Layout", "Bengaluru",
            "Near BDA Complex Gate", List.of(p4), "seed-4"
        ));

        var i5 = issueService.createIssue(citizen.getEmail(), new IssueCreateRequest(
            catDrain, "Stormwater grate clogged before monsoon showers",
            "Silt and plastic debris blocking the primary stormwater intake grate at 8th Cross.",
            "HIGH", new BigDecimal("13.0067520"), new BigDecimal("77.5699960"),
            "Sampige Road, 8th Cross, Malleswaram", "Malleswaram", "Bengaluru",
            "Near 8th Cross Park", List.of(p5), "seed-5"
        ));
        issueService.adminUpdateStatus(admin.getEmail(), i5.id(), new AdminVerifyOrStatusRequest(
            "VERIFIED", deptDrain, "HIGH",
            "Inspected drain grate; scheduling vacuum desilting crew.", "Silt depth > 40cm"
        ));

        issueService.createIssue(citizen.getEmail(), new IssueCreateRequest(
            catSignal, "Pedestrian walk signal stuck on red at Anil Kumble Circle",
            "Eastbound pedestrian crossing button does not trigger walk phase during peak hours.",
            "HIGH", new BigDecimal("12.9756200"), new BigDecimal("77.6012050"),
            "MG Road & Brigade Junction", "MG Road", "Bengaluru",
            "Anil Kumble Circle", List.of(p6), "seed-6"
        ));

        opsService.createAnnouncement(admin.getEmail(), new AnnouncementRequest(
            "Pre-Monsoon Stormwater & Streetlight Drive Active",
            "Municipal crews are prioritizing blocked drains, potholes, and dark corridors across all city wards this week.",
            "INFO", true
        ));
    }

    private UserEntity ensureAdminAccount(RoleEntity adminRole) {
        String normEmail = adminEmail.trim().toLowerCase();
        boolean isDev = env.getActiveProfiles().length == 0
            || Arrays.stream(env.getActiveProfiles()).anyMatch(p ->
                "dev".equalsIgnoreCase(p) || "default".equalsIgnoreCase(p) || "test".equalsIgnoreCase(p));
        String resolvedPwd = (adminPassword != null && !adminPassword.isBlank())
            ? adminPassword
            : (isDev ? DEV_ADMIN_PWD : null);

        var existing = userRepo.findByEmailIgnoreCase(normEmail);
        if (existing.isPresent()) {
            UserEntity u = existing.get();
            u.setRole(adminRole);
            u.setActive(true);
            u.setEmailVerified(true);
            if (resetAdmin && resolvedPwd != null) {
                u.setPasswordHash(encoder.encode(resolvedPwd));
            }
            return userRepo.save(u);
        }

        if (resolvedPwd == null) {
            return null;
        }

        UserEntity admin = new UserEntity();
        admin.setRole(adminRole);
        admin.setFullName("Vikram Nair (Municipal Admin)");
        admin.setEmail(normEmail);
        admin.setMobileNumber("+91 80 2299 4400");
        admin.setPasswordHash(encoder.encode(resolvedPwd));
        admin.setCity("Bengaluru");
        admin.setNeighborhood("Civic Center HQ");
        admin.setActive(true);
        admin.setEmailVerified(true);
        return userRepo.save(admin);
    }

    private Long createSamplePhoto(Long ownerId, String label, Color accent) throws Exception {
        BufferedImage img = new BufferedImage(640, 380, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = img.createGraphics();
        g.setColor(new Color(248, 250, 252));
        g.fillRect(0, 0, 640, 380);
        g.setColor(accent);
        g.fillRoundRect(28, 28, 584, 324, 24, 24);
        g.setColor(new Color(15, 23, 42, 190));
        g.fillRoundRect(48, 120, 544, 140, 18, 18);
        g.setColor(Color.WHITE);
        g.setFont(new Font("SansSerif", Font.BOLD, 24));
        g.drawString("CivicConnect Verified Field Capture", 72, 175);
        g.setFont(new Font("SansSerif", Font.PLAIN, 18));
        g.drawString(label, 72, 215);
        g.dispose();

        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        ImageIO.write(img, "png", bos);
        byte[] bytes = bos.toByteArray();

        String safeKey = "issues/" + UUID.randomUUID() + ".png";
        Path target = storageRoot.resolve(safeKey).normalize();
        Files.createDirectories(target.getParent());
        Files.write(target, bytes);

        UploadedFileEntity uf = new UploadedFileEntity();
        uf.setOwnerUserId(ownerId);
        uf.setPurpose("ISSUE_PHOTO");
        uf.setOriginalFilename(label.toLowerCase().replaceAll("[^a-z0-9]+", "-") + ".png");
        uf.setSafeStorageKey(safeKey);
        uf.setContentType("image/png");
        uf.setSizeBytes((long) bytes.length);
        return fileRepo.save(uf).getId();
    }
}
