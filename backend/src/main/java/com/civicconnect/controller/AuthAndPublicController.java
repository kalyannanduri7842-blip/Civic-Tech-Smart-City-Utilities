package com.civicconnect.controller;

import com.civicconnect.dto.CivicDtos.*;
import com.civicconnect.entity.IdentityEntities.UploadedFileEntity;
import com.civicconnect.repository.CivicRepositories.UserRepository;
import com.civicconnect.security.GlobalExceptionHandler.ApiException;
import com.civicconnect.service.*;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class AuthAndPublicController {

    private final AuthAndProfileService authService;
    private final IssueWorkflowService issueService;
    private final MunicipalityOpsService opsService;
    private final GeocodingService geocodeService;
    private final NotificationAndAuditService notifService;
    private final FileStorageService fileService;
    private final UserRepository userRepo;

    public AuthAndPublicController(
        AuthAndProfileService authService,
        IssueWorkflowService issueService,
        MunicipalityOpsService opsService,
        GeocodingService geocodeService,
        NotificationAndAuditService notifService,
        FileStorageService fileService,
        UserRepository userRepo
    ) {
        this.authService = authService;
        this.issueService = issueService;
        this.opsService = opsService;
        this.geocodeService = geocodeService;
        this.notifService = notifService;
        this.fileService = fileService;
        this.userRepo = userRepo;
    }

    @GetMapping("/health")
    public ApiEnvelope<Map<String, Object>> health() {
        return ApiEnvelope.ok("CivicConnect backend operational", Map.of("status", "UP", "service", "civicconnect"));
    }

    @PostMapping("/auth/register")
    public ResponseEntity<ApiEnvelope<AuthResponse>> registerJson(@Valid @RequestBody RegisterRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiEnvelope.ok("Citizen account created successfully.", authService.registerCitizen(req, null)));
    }

    @PostMapping(value = "/auth/register-with-photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiEnvelope<AuthResponse>> registerMultipart(
        @Valid @RequestPart("data") RegisterRequest req,
        @RequestPart(value = "photo", required = false) MultipartFile photo
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiEnvelope.ok("Citizen account created successfully.", authService.registerCitizen(req, photo)));
    }

    @PostMapping("/auth/login")
    public ApiEnvelope<AuthResponse> login(@Valid @RequestBody LoginRequest req) {
        return ApiEnvelope.ok("Signed in successfully.", authService.login(req));
    }

    @PostMapping("/auth/admin/login")
    public ApiEnvelope<AuthResponse> adminLogin(@Valid @RequestBody LoginRequest req) {
        return ApiEnvelope.ok("Administrator verified.", authService.adminLogin(req));
    }

    @PostMapping("/auth/refresh")
    public ApiEnvelope<AuthResponse> refresh(@Valid @RequestBody RefreshRequest req) {
        return ApiEnvelope.ok("Token refreshed.", authService.refresh(req));
    }

    @PostMapping("/auth/logout")
    public ApiEnvelope<Void> logout(Authentication auth) {
        if (auth != null) {
            authService.logout(auth.getName());
        }
        return ApiEnvelope.ok("Signed out.", null);
    }

    @PostMapping("/auth/forgot-password")
    public ApiEnvelope<Map<String, String>> forgotPassword(@Valid @RequestBody ForgotPasswordRequest req) {
        String tokenOrMsg = authService.requestPasswordReset(req);
        return ApiEnvelope.ok("Password reset instructions prepared.", Map.of("resetTokenPreview", tokenOrMsg));
    }

    @PostMapping("/auth/reset-password")
    public ApiEnvelope<Void> resetPassword(@Valid @RequestBody ResetPasswordRequest req) {
        authService.resetPassword(req);
        return ApiEnvelope.ok("Password reset successfully. You may now sign in.", null);
    }

    @GetMapping("/public/summary")
    public ApiEnvelope<PublicStatsDto> publicSummary() {
        return ApiEnvelope.ok("City overview loaded.", issueService.getPublicStats());
    }

    @GetMapping("/public/categories")
    public ApiEnvelope<List<CategoryDto>> publicCategories() {
        return ApiEnvelope.ok("Categories loaded.", opsService.listCategories());
    }

    @GetMapping("/public/departments")
    public ApiEnvelope<List<DepartmentDto>> publicDepartments() {
        return ApiEnvelope.ok("Departments loaded.", opsService.listDepartments());
    }

    @GetMapping("/public/announcements")
    public ApiEnvelope<List<AnnouncementDto>> publicAnnouncements() {
        return ApiEnvelope.ok("Announcements loaded.", opsService.listAnnouncements(true));
    }

    @GetMapping("/public/issues")
    public ApiEnvelope<List<PublicIssueSummaryDto>> publicIssues(
        @RequestParam(required = false) Long categoryId,
        @RequestParam(required = false) String status,
        @RequestParam(required = false) String priority,
        @RequestParam(required = false) Long departmentId,
        @RequestParam(required = false) Instant fromDate,
        @RequestParam(required = false) Instant toDate,
        @RequestParam(required = false) String q
    ) {
        return ApiEnvelope.ok("Public map issues loaded.",
            issueService.searchPublicIssues(categoryId, status, priority, departmentId, fromDate, toDate, q));
    }

    @GetMapping("/public/issues/{id}")
    public ApiEnvelope<IssueDetailDto> publicIssueDetail(@PathVariable Long id) {
        return ApiEnvelope.ok("Issue details loaded.", issueService.getPublicIssueFullNonSensitive(id));
    }

    @PostMapping("/public/contact")
    public ResponseEntity<ApiEnvelope<ContactMessageDto>> submitContact(@Valid @RequestBody ContactCreateRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiEnvelope.ok("Your message has been submitted to the civic helpdesk.", opsService.submitContact(req)));
    }

    @GetMapping("/geocode/search")
    public ApiEnvelope<List<GeocodeResultDto>> geocodeSearch(@RequestParam String q) {
        return ApiEnvelope.ok("Geocoding results.", geocodeService.search(q));
    }

    @GetMapping("/geocode/reverse")
    public ApiEnvelope<GeocodeResultDto> geocodeReverse(@RequestParam double lat, @RequestParam double lon) {
        return ApiEnvelope.ok("Reverse geocoding result.", geocodeService.reverse(lat, lon));
    }

    @GetMapping(value = "/files/issue/{folder}/{filename}")
    public ResponseEntity<Resource> servePublicIssuePhoto(@PathVariable String folder, @PathVariable String filename) {
        if (!"issues".equals(folder) && !"resolutions".equals(folder)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Public access limited to issue photos.");
        }
        var loaded = fileService.loadByStorageKey(folder + "/" + filename);
        return ResponseEntity.ok()
            .header(HttpHeaders.CACHE_CONTROL, "max-age=3600")
            .contentType(MediaType.parseMediaType(loaded.meta().getContentType()))
            .body(loaded.resource());
    }

    @GetMapping(value = "/files/{id}")
    public ResponseEntity<Resource> serveAuthenticatedFile(@PathVariable Long id, Authentication auth) {
        var loaded = fileService.loadById(id);
        UploadedFileEntity meta = loaded.meta();
        if ("PROFILE_PHOTO".equals(meta.getPurpose())) {
            var viewer = userRepo.findByEmailIgnoreCase(auth.getName())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found."));
            boolean isAdmin = "ADMIN".equals(viewer.getRole().getName());
            if (!isAdmin && !viewer.getId().equals(meta.getOwnerUserId())) {
                throw new ApiException(HttpStatus.FORBIDDEN, "Cannot access another user's private file.");
            }
        }
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType(meta.getContentType()))
            .body(loaded.resource());
    }

    @GetMapping("/notifications")
    public ApiEnvelope<List<NotificationDto>> myNotifications(Authentication auth) {
        return ApiEnvelope.ok("Notifications loaded.", notifService.listForUser(auth.getName()));
    }

    @GetMapping("/notifications/unread-count")
    public ApiEnvelope<Map<String, Long>> unreadCount(Authentication auth) {
        return ApiEnvelope.ok("Unread count.", Map.of("count", notifService.unreadCount(auth.getName())));
    }

    @PatchMapping("/notifications/{id}/read")
    public ApiEnvelope<NotificationDto> markRead(@PathVariable Long id, Authentication auth) {
        return ApiEnvelope.ok("Marked as read.", notifService.markRead(auth.getName(), id));
    }

    @PatchMapping("/notifications/read-all")
    public ApiEnvelope<Void> markAllRead(Authentication auth) {
        notifService.markAllRead(auth.getName());
        return ApiEnvelope.ok("All notifications marked as read.", null);
    }

    @GetMapping(value = "/notifications/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamNotifications(Authentication auth) {
        return notifService.subscribe(auth.getName());
    }
}
