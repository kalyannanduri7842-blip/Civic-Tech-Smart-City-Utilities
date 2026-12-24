package com.civicconnect.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public class CivicDtos {

    public record ApiEnvelope<T>(boolean success, String message, T data, Instant timestamp) {
        public static <T> ApiEnvelope<T> ok(String msg, T data) {
            return new ApiEnvelope<>(true, msg, data, Instant.now());
        }
        public static <T> ApiEnvelope<T> fail(String msg, T data) {
            return new ApiEnvelope<>(false, msg, data, Instant.now());
        }
    }

    public record RegisterRequest(
        @NotBlank @Size(min = 2, max = 120) String fullName,
        @NotBlank @Email @Size(max = 160) String email,
        @NotBlank @Pattern(regexp = "^[+0-9\\s-]{8,20}$", message = "Enter a valid mobile number (8-20 digits)") String mobileNumber,
        @NotBlank @Size(min = 8, max = 100) String password,
        @NotBlank String confirmPassword,
        @NotBlank @Size(min = 2, max = 100) String city,
        @NotBlank @Size(min = 2, max = 120) String neighborhood
    ) {}

    public record LoginRequest(
        @NotBlank @Email String email,
        @NotBlank String password
    ) {}

    public record RefreshRequest(@NotBlank String refreshToken) {}

    public record ForgotPasswordRequest(@NotBlank @Email String email) {}

    public record ResetPasswordRequest(
        @NotBlank String token,
        @NotBlank @Size(min = 8, max = 100) String newPassword,
        @NotBlank String confirmPassword
    ) {}

    public record UserDto(
        Long id, String fullName, String email, String mobileNumber, String role,
        String city, String neighborhood, String profilePhotoUrl, boolean active,
        String addressLine, String bio, boolean alertsEnabled, Instant createdAt
    ) {}

    public record AuthResponse(String accessToken, String refreshToken, UserDto user) {}

    public record ProfileUpdateRequest(
        @NotBlank @Size(min = 2, max = 120) String fullName,
        @NotBlank @Pattern(regexp = "^[+0-9\\s-]{8,20}$") String mobileNumber,
        @NotBlank @Size(min = 2, max = 100) String city,
        @NotBlank @Size(min = 2, max = 120) String neighborhood,
        @Size(max = 255) String addressLine,
        @Size(max = 500) String bio,
        Boolean alertsEnabled
    ) {}

    public record DepartmentDto(
        Long id, String code, String name, String description, String contactEmail,
        Integer slaHours, boolean active, long totalAssigned, long openAssigned, long resolvedAssigned
    ) {}

    public record DepartmentUpsertRequest(
        @NotBlank @Size(min = 2, max = 40) String code,
        @NotBlank @Size(min = 2, max = 140) String name,
        @NotBlank @Size(min = 5, max = 500) String description,
        @NotBlank @Email @Size(max = 160) String contactEmail,
        @NotNull @Min(1) @Max(720) Integer slaHours,
        Boolean active
    ) {}

    public record CategoryDto(
        Long id, String slug, String name, String description, String iconKey,
        String colorHex, Long defaultDepartmentId, String defaultDepartmentName, boolean active, long issueCount
    ) {}

    public record CategoryUpdateRequest(
        @NotBlank @Size(min = 2, max = 120) String name,
        @NotBlank @Size(max = 400) String description,
        Long defaultDepartmentId,
        Boolean active
    ) {}

    public record PhotoDto(Long id, String url, String originalFilename, String caption, Instant createdAt) {}

    public record StatusHistoryDto(
        Long id, String previousStatus, String newStatus, String changedByName,
        String changedByRole, String publicRemarks, String internalRemarks, Instant changedAt
    ) {}

    public record CommentDto(Long id, String authorName, String authorRole, String body, Instant createdAt) {}

    public record InternalNoteDto(Long id, String authorName, String note, Instant createdAt) {}

    public record FeedbackDto(Long id, Long issueId, boolean confirmedResolved, Integer rating, String feedbackText, Instant createdAt) {}

    public record IssueCreateRequest(
        @NotNull Long categoryId,
        @NotBlank @Size(min = 5, max = 180) String title,
        @NotBlank @Size(min = 10, max = 4000) String description,
        @NotBlank @Pattern(regexp = "LOW|MEDIUM|HIGH|CRITICAL") String priority,
        @NotNull @DecimalMin("-90.0") @DecimalMax("90.0") BigDecimal latitude,
        @NotNull @DecimalMin("-180.0") @DecimalMax("180.0") BigDecimal longitude,
        @NotBlank @Size(min = 3, max = 255) String address,
        @NotBlank @Size(min = 2, max = 120) String neighborhood,
        @NotBlank @Size(min = 2, max = 100) String city,
        @Size(max = 180) String landmark,
        List<Long> photoFileIds,
        String idempotencyKey
    ) {}

    public record PublicIssueSummaryDto(
        Long id, String complaintCode, String title, String description,
        Long categoryId, String categorySlug, String categoryName, String iconKey, String colorHex,
        String priority, String status, BigDecimal latitude, BigDecimal longitude,
        String neighborhood, String city, String landmark, String areaLabel,
        Long departmentId, String departmentName, String publicUpdateSummary,
        String primaryPhotoUrl, Instant reportedAt, Instant resolvedAt, Instant updatedAt
    ) {}

    public record IssueDetailDto(
        Long id, String complaintCode, String title, String description,
        Long categoryId, String categorySlug, String categoryName, String iconKey, String colorHex,
        String priority, String status, BigDecimal latitude, BigDecimal longitude,
        String address, String neighborhood, String city, String landmark,
        Long departmentId, String departmentName, String publicUpdateSummary,
        String reporterName, String reporterEmail, String reporterMobile,
        Instant reportedAt, Instant assignedAt, Instant resolvedAt, Instant closedAt, Instant dueAt, Instant updatedAt,
        List<PhotoDto> photos, List<PhotoDto> resolutionPhotos,
        List<StatusHistoryDto> statusHistory, List<CommentDto> comments,
        List<InternalNoteDto> internalNotes, FeedbackDto feedback
    ) {}

    public record AdminVerifyOrStatusRequest(
        @NotBlank @Pattern(regexp = "VERIFIED|ASSIGNED|IN_PROGRESS|RESOLVED|CLOSED|REJECTED|REOPENED") String status,
        Long departmentId,
        @Pattern(regexp = "LOW|MEDIUM|HIGH|CRITICAL") String priority,
        @Size(max = 500) String publicRemarks,
        @Size(max = 500) String internalRemarks
    ) {}

    public record AssignDepartmentRequest(
        @NotNull Long departmentId,
        @Size(max = 500) String publicRemarks,
        @Size(max = 500) String internalRemarks
    ) {}

    public record PriorityUpdateRequest(@NotBlank @Pattern(regexp = "LOW|MEDIUM|HIGH|CRITICAL") String priority) {}

    public record CommentRequest(@NotBlank @Size(min = 2, max = 2000) String body) {}

    public record InternalNoteRequest(@NotBlank @Size(min = 2, max = 2000) String note) {}

    public record ReopenRequest(@NotBlank @Size(min = 5, max = 500) String reason) {}

    public record FeedbackRequest(
        boolean confirmedResolved,
        @NotNull @Min(1) @Max(5) Integer rating,
        @Size(max = 1000) String feedbackText
    ) {}

    public record ContactCreateRequest(
        @NotBlank @Size(min = 2, max = 120) String name,
        @NotBlank @Email @Size(max = 160) String email,
        @NotBlank @Size(min = 3, max = 200) String subject,
        @NotBlank @Size(min = 10, max = 3000) String message
    ) {}

    public record ContactMessageDto(
        Long id, String referenceCode, String name, String email, String subject,
        String message, String status, String adminReply, Instant createdAt, Instant updatedAt
    ) {}

    public record ContactStatusRequest(
        @NotBlank @Pattern(regexp = "NEW|READ|RESOLVED") String status,
        @Size(max = 1000) String adminReply
    ) {}

    public record AnnouncementRequest(
        @NotBlank @Size(min = 3, max = 180) String title,
        @NotBlank @Size(min = 5, max = 1000) String message,
        @NotBlank @Pattern(regexp = "INFO|WARNING|URGENT") String severity,
        Boolean active
    ) {}

    public record AnnouncementDto(
        Long id, String title, String message, String severity, boolean active, Instant createdAt
    ) {}

    public record NotificationDto(
        Long id, String title, String message, String type, Long relatedIssueId,
        String relatedComplaintCode, boolean read, Instant createdAt
    ) {}

    public record CitizenSummaryDto(
        Long id, String fullName, String email, String mobileNumber, String city,
        String neighborhood, boolean active, long totalReports, Instant createdAt
    ) {}

    public record PublicStatsDto(
        long totalReported, long resolvedCount, long pendingCount, long inProgressCount,
        long departmentsCount, long categoriesCount, double avgResolutionHours,
        List<PublicIssueSummaryDto> recentIssues, List<CategoryDto> categories,
        List<AnnouncementDto> announcements
    ) {}

    public record AdminAnalyticsDto(
        long totalComplaints, long pendingComplaints, long assignedComplaints,
        long inProgressComplaints, long resolvedComplaints, long reopenedComplaints,
        long overdueComplaints, double avgResolutionHours, long totalCitizens,
        List<Map<String, Object>> byCategory, List<Map<String, Object>> byStatus,
        List<Map<String, Object>> monthlyTrends, List<Map<String, Object>> departmentPerformance,
        List<Map<String, Object>> byLocality, List<Map<String, Object>> highPriorityList
    ) {}

    public record AuditLogDto(
        Long id, String actorName, String action, String entityType, Long entityId, String details, Instant createdAt
    ) {}

    public record GeocodeResultDto(String displayName, double latitude, double longitude, String city, String neighborhood) {}
}
