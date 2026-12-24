package com.civicconnect.controller;

import com.civicconnect.dto.CivicDtos.*;
import com.civicconnect.service.IssueWorkflowService;
import com.civicconnect.service.MunicipalityOpsService;
import com.civicconnect.service.NotificationAndAuditService;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminOperationsController {

    private final IssueWorkflowService issueService;
    private final MunicipalityOpsService opsService;
    private final NotificationAndAuditService notifService;

    public AdminOperationsController(
        IssueWorkflowService issueService,
        MunicipalityOpsService opsService,
        NotificationAndAuditService notifService
    ) {
        this.issueService = issueService;
        this.opsService = opsService;
        this.notifService = notifService;
    }

    @GetMapping("/analytics")
    public ApiEnvelope<AdminAnalyticsDto> analytics() {
        return ApiEnvelope.ok("Admin analytics loaded.", issueService.getAdminAnalytics());
    }

    @GetMapping("/issues")
    public ApiEnvelope<List<IssueDetailDto>> listIssues(
        @RequestParam(required = false) Long categoryId,
        @RequestParam(required = false) String status,
        @RequestParam(required = false) String priority,
        @RequestParam(required = false) Long departmentId,
        @RequestParam(required = false) Instant fromDate,
        @RequestParam(required = false) Instant toDate,
        @RequestParam(required = false) String q
    ) {
        return ApiEnvelope.ok("All complaints loaded.",
            issueService.listAllForAdmin(categoryId, status, priority, departmentId, fromDate, toDate, q));
    }

    @GetMapping("/issues/{id}")
    public ApiEnvelope<IssueDetailDto> getIssue(@PathVariable Long id) {
        return ApiEnvelope.ok("Complaint detail loaded.", issueService.getIssueForAdmin(id));
    }

    @PatchMapping("/issues/{id}/status")
    public ApiEnvelope<IssueDetailDto> updateStatus(
        Authentication auth,
        @PathVariable Long id,
        @Valid @RequestBody AdminVerifyOrStatusRequest req
    ) {
        return ApiEnvelope.ok("Complaint status updated.", issueService.adminUpdateStatus(auth.getName(), id, req));
    }

    @PostMapping("/issues/{id}/assign-department")
    public ApiEnvelope<IssueDetailDto> assignDepartment(
        Authentication auth,
        @PathVariable Long id,
        @Valid @RequestBody AssignDepartmentRequest req
    ) {
        return ApiEnvelope.ok("Department assigned.", issueService.adminAssignDepartment(auth.getName(), id, req));
    }

    @PatchMapping("/issues/{id}/priority")
    public ApiEnvelope<IssueDetailDto> updatePriority(
        Authentication auth,
        @PathVariable Long id,
        @Valid @RequestBody PriorityUpdateRequest req
    ) {
        return ApiEnvelope.ok("Priority updated.", issueService.adminUpdatePriority(auth.getName(), id, req));
    }

    @PostMapping("/issues/{id}/comments")
    public ResponseEntity<ApiEnvelope<CommentDto>> addPublicUpdate(
        Authentication auth,
        @PathVariable Long id,
        @Valid @RequestBody CommentRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiEnvelope.ok("Public update posted.", issueService.addComment(auth.getName(), id, req, true)));
    }

    @PostMapping("/issues/{id}/internal-notes")
    public ResponseEntity<ApiEnvelope<InternalNoteDto>> addInternalNote(
        Authentication auth,
        @PathVariable Long id,
        @Valid @RequestBody InternalNoteRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiEnvelope.ok("Internal note saved.", issueService.addInternalNote(auth.getName(), id, req)));
    }

    @PostMapping(value = "/issues/{id}/resolution-photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiEnvelope<PhotoDto>> uploadResolutionPhoto(
        Authentication auth,
        @PathVariable Long id,
        @RequestPart("file") MultipartFile file,
        @RequestParam(value = "caption", required = false) String caption
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiEnvelope.ok("Resolution photo uploaded.", issueService.addResolutionPhoto(auth.getName(), id, file, caption)));
    }

    @GetMapping("/issues/export/csv")
    public ResponseEntity<String> exportCsv() {
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"civicconnect-issues-report.csv\"")
            .contentType(MediaType.parseMediaType("text/csv"))
            .body(issueService.exportCsv());
    }

    @GetMapping("/departments")
    public ApiEnvelope<List<DepartmentDto>> departments() {
        return ApiEnvelope.ok("Departments loaded.", opsService.listDepartments());
    }

    @PostMapping("/departments")
    public ResponseEntity<ApiEnvelope<DepartmentDto>> createDepartment(
        Authentication auth,
        @Valid @RequestBody DepartmentUpsertRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiEnvelope.ok("Department created.", opsService.createDepartment(auth.getName(), req)));
    }

    @PutMapping("/departments/{id}")
    public ApiEnvelope<DepartmentDto> updateDepartment(
        Authentication auth,
        @PathVariable Long id,
        @Valid @RequestBody DepartmentUpsertRequest req
    ) {
        return ApiEnvelope.ok("Department updated.", opsService.updateDepartment(auth.getName(), id, req));
    }

    @PutMapping("/categories/{id}")
    public ApiEnvelope<CategoryDto> updateCategory(
        Authentication auth,
        @PathVariable Long id,
        @Valid @RequestBody CategoryUpdateRequest req
    ) {
        return ApiEnvelope.ok("Category updated.", opsService.updateCategory(auth.getName(), id, req));
    }

    @GetMapping("/citizens")
    public ApiEnvelope<List<CitizenSummaryDto>> citizens() {
        return ApiEnvelope.ok("Citizens loaded.", opsService.listCitizens());
    }

    @PatchMapping("/citizens/{id}/toggle-active")
    public ApiEnvelope<CitizenSummaryDto> toggleCitizen(Authentication auth, @PathVariable Long id) {
        return ApiEnvelope.ok("Citizen account status updated.", opsService.toggleCitizenActive(auth.getName(), id));
    }

    @GetMapping("/announcements")
    public ApiEnvelope<List<AnnouncementDto>> allAnnouncements() {
        return ApiEnvelope.ok("Announcements loaded.", opsService.listAnnouncements(false));
    }

    @PostMapping("/announcements")
    public ResponseEntity<ApiEnvelope<AnnouncementDto>> createAnnouncement(
        Authentication auth,
        @Valid @RequestBody AnnouncementRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiEnvelope.ok("Announcement broadcast to all citizens.", opsService.createAnnouncement(auth.getName(), req)));
    }

    @GetMapping("/contact-messages")
    public ApiEnvelope<List<ContactMessageDto>> contactMessages() {
        return ApiEnvelope.ok("Contact messages loaded.", opsService.listContactMessages());
    }

    @PatchMapping("/contact-messages/{id}")
    public ApiEnvelope<ContactMessageDto> updateContactMessage(
        Authentication auth,
        @PathVariable Long id,
        @Valid @RequestBody ContactStatusRequest req
    ) {
        return ApiEnvelope.ok("Contact message updated.", opsService.updateContactStatus(auth.getName(), id, req));
    }

    @GetMapping("/audit-logs")
    public ApiEnvelope<List<AuditLogDto>> auditLogs() {
        return ApiEnvelope.ok("Audit logs loaded.", notifService.listAuditLogs());
    }
}
