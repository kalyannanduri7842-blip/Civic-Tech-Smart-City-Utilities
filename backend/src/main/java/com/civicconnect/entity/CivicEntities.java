package com.civicconnect.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

public class CivicEntities {

    @Entity
    @Table(name = "departments")
    public static class DepartmentEntity {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(nullable = false, unique = true, length = 40)
        private String code;

        @Column(nullable = false, unique = true, length = 140)
        private String name;

        @Column(nullable = false, length = 500)
        private String description;

        @Column(name = "contact_email", nullable = false, length = 160)
        private String contactEmail;

        @Column(name = "sla_hours", nullable = false)
        private Integer slaHours = 72;

        @Column(nullable = false)
        private boolean active = true;

        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        @Column(name = "updated_at", nullable = false)
        private Instant updatedAt = Instant.now();

        @PreUpdate
        public void preUpdate() { this.updatedAt = Instant.now(); }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getCode() { return code; }
        public void setCode(String code) { this.code = code; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getContactEmail() { return contactEmail; }
        public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }
        public Integer getSlaHours() { return slaHours; }
        public void setSlaHours(Integer slaHours) { this.slaHours = slaHours; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
        public Instant getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
    }

    @Entity
    @Table(name = "issue_categories")
    public static class IssueCategoryEntity {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(nullable = false, unique = true, length = 60)
        private String slug;

        @Column(nullable = false, unique = true, length = 120)
        private String name;

        @Column(nullable = false, length = 400)
        private String description;

        @Column(name = "icon_key", nullable = false, length = 40)
        private String iconKey;

        @Column(name = "color_hex", nullable = false, length = 16)
        private String colorHex;

        @Column(name = "default_department_id")
        private Long defaultDepartmentId;

        @Column(nullable = false)
        private boolean active = true;

        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getSlug() { return slug; }
        public void setSlug(String slug) { this.slug = slug; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getIconKey() { return iconKey; }
        public void setIconKey(String iconKey) { this.iconKey = iconKey; }
        public String getColorHex() { return colorHex; }
        public void setColorHex(String colorHex) { this.colorHex = colorHex; }
        public Long getDefaultDepartmentId() { return defaultDepartmentId; }
        public void setDefaultDepartmentId(Long defaultDepartmentId) { this.defaultDepartmentId = defaultDepartmentId; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity
    @Table(name = "issues")
    public static class IssueEntity {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(name = "complaint_code", nullable = false, unique = true, length = 40)
        private String complaintCode;

        @Column(name = "citizen_id", nullable = false)
        private Long citizenId;

        @Column(name = "category_id", nullable = false)
        private Long categoryId;

        @Column(name = "assigned_department_id")
        private Long assignedDepartmentId;

        @Column(nullable = false, length = 180)
        private String title;

        @Column(nullable = false, columnDefinition = "TEXT")
        private String description;

        @Column(nullable = false, length = 20)
        private String priority = "MEDIUM";

        @Column(nullable = false, length = 30)
        private String status = "SUBMITTED";

        @Column(nullable = false, precision = 10, scale = 7)
        private BigDecimal latitude;

        @Column(nullable = false, precision = 10, scale = 7)
        private BigDecimal longitude;

        @Column(nullable = false, length = 255)
        private String address;

        @Column(nullable = false, length = 120)
        private String neighborhood;

        @Column(nullable = false, length = 100)
        private String city;

        @Column(length = 180)
        private String landmark;

        @Column(name = "public_update_summary", length = 500)
        private String publicUpdateSummary;

        @Column(name = "duplicate_guard_hash", length = 64)
        private String duplicateGuardHash;

        @Column(name = "reported_at", nullable = false)
        private Instant reportedAt = Instant.now();

        @Column(name = "assigned_at")
        private Instant assignedAt;

        @Column(name = "resolved_at")
        private Instant resolvedAt;

        @Column(name = "closed_at")
        private Instant closedAt;

        @Column(name = "due_at")
        private Instant dueAt;

        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        @Column(name = "updated_at", nullable = false)
        private Instant updatedAt = Instant.now();

        @PreUpdate
        public void preUpdate() { this.updatedAt = Instant.now(); }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getComplaintCode() { return complaintCode; }
        public void setComplaintCode(String complaintCode) { this.complaintCode = complaintCode; }
        public Long getCitizenId() { return citizenId; }
        public void setCitizenId(Long citizenId) { this.citizenId = citizenId; }
        public Long getCategoryId() { return categoryId; }
        public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
        public Long getAssignedDepartmentId() { return assignedDepartmentId; }
        public void setAssignedDepartmentId(Long assignedDepartmentId) { this.assignedDepartmentId = assignedDepartmentId; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getPriority() { return priority; }
        public void setPriority(String priority) { this.priority = priority; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public BigDecimal getLatitude() { return latitude; }
        public void setLatitude(BigDecimal latitude) { this.latitude = latitude; }
        public BigDecimal getLongitude() { return longitude; }
        public void setLongitude(BigDecimal longitude) { this.longitude = longitude; }
        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }
        public String getNeighborhood() { return neighborhood; }
        public void setNeighborhood(String neighborhood) { this.neighborhood = neighborhood; }
        public String getCity() { return city; }
        public void setCity(String city) { this.city = city; }
        public String getLandmark() { return landmark; }
        public void setLandmark(String landmark) { this.landmark = landmark; }
        public String getPublicUpdateSummary() { return publicUpdateSummary; }
        public void setPublicUpdateSummary(String publicUpdateSummary) { this.publicUpdateSummary = publicUpdateSummary; }
        public String getDuplicateGuardHash() { return duplicateGuardHash; }
        public void setDuplicateGuardHash(String duplicateGuardHash) { this.duplicateGuardHash = duplicateGuardHash; }
        public Instant getReportedAt() { return reportedAt; }
        public void setReportedAt(Instant reportedAt) { this.reportedAt = reportedAt; }
        public Instant getAssignedAt() { return assignedAt; }
        public void setAssignedAt(Instant assignedAt) { this.assignedAt = assignedAt; }
        public Instant getResolvedAt() { return resolvedAt; }
        public void setResolvedAt(Instant resolvedAt) { this.resolvedAt = resolvedAt; }
        public Instant getClosedAt() { return closedAt; }
        public void setClosedAt(Instant closedAt) { this.closedAt = closedAt; }
        public Instant getDueAt() { return dueAt; }
        public void setDueAt(Instant dueAt) { this.dueAt = dueAt; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
        public Instant getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
    }

    @Entity
    @Table(name = "issue_photos")
    public static class IssuePhotoEntity {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(name = "issue_id", nullable = false)
        private Long issueId;

        @Column(name = "file_id", nullable = false)
        private Long fileId;

        @Column(length = 255)
        private String caption;

        @Column(name = "sort_order", nullable = false)
        private Integer sortOrder = 0;

        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getIssueId() { return issueId; }
        public void setIssueId(Long issueId) { this.issueId = issueId; }
        public Long getFileId() { return fileId; }
        public void setFileId(Long fileId) { this.fileId = fileId; }
        public String getCaption() { return caption; }
        public void setCaption(String caption) { this.caption = caption; }
        public Integer getSortOrder() { return sortOrder; }
        public void setSortOrder(Integer sortOrder) { this.sortOrder = sortOrder; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity
    @Table(name = "issue_resolution_photos")
    public static class IssueResolutionPhotoEntity {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(name = "issue_id", nullable = false)
        private Long issueId;

        @Column(name = "file_id", nullable = false)
        private Long fileId;

        @Column(name = "uploaded_by_user_id", nullable = false)
        private Long uploadedByUserId;

        @Column(length = 255)
        private String caption;

        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getIssueId() { return issueId; }
        public void setIssueId(Long issueId) { this.issueId = issueId; }
        public Long getFileId() { return fileId; }
        public void setFileId(Long fileId) { this.fileId = fileId; }
        public Long getUploadedByUserId() { return uploadedByUserId; }
        public void setUploadedByUserId(Long uploadedByUserId) { this.uploadedByUserId = uploadedByUserId; }
        public String getCaption() { return caption; }
        public void setCaption(String caption) { this.caption = caption; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity
    @Table(name = "issue_status_history")
    public static class IssueStatusHistoryEntity {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(name = "issue_id", nullable = false)
        private Long issueId;

        @Column(name = "previous_status", length = 30)
        private String previousStatus;

        @Column(name = "new_status", nullable = false, length = 30)
        private String newStatus;

        @Column(name = "changed_by_user_id", nullable = false)
        private Long changedByUserId;

        @Column(name = "public_remarks", length = 500)
        private String publicRemarks;

        @Column(name = "internal_remarks", length = 500)
        private String internalRemarks;

        @Column(name = "changed_at", nullable = false)
        private Instant changedAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getIssueId() { return issueId; }
        public void setIssueId(Long issueId) { this.issueId = issueId; }
        public String getPreviousStatus() { return previousStatus; }
        public void setPreviousStatus(String previousStatus) { this.previousStatus = previousStatus; }
        public String getNewStatus() { return newStatus; }
        public void setNewStatus(String newStatus) { this.newStatus = newStatus; }
        public Long getChangedByUserId() { return changedByUserId; }
        public void setChangedByUserId(Long changedByUserId) { this.changedByUserId = changedByUserId; }
        public String getPublicRemarks() { return publicRemarks; }
        public void setPublicRemarks(String publicRemarks) { this.publicRemarks = publicRemarks; }
        public String getInternalRemarks() { return internalRemarks; }
        public void setInternalRemarks(String internalRemarks) { this.internalRemarks = internalRemarks; }
        public Instant getChangedAt() { return changedAt; }
        public void setChangedAt(Instant changedAt) { this.changedAt = changedAt; }
    }

    @Entity
    @Table(name = "department_assignments")
    public static class DepartmentAssignmentEntity {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(name = "issue_id", nullable = false)
        private Long issueId;

        @Column(name = "department_id", nullable = false)
        private Long departmentId;

        @Column(name = "assigned_by_user_id", nullable = false)
        private Long assignedByUserId;

        @Column(length = 500)
        private String notes;

        @Column(name = "assigned_at", nullable = false)
        private Instant assignedAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getIssueId() { return issueId; }
        public void setIssueId(Long issueId) { this.issueId = issueId; }
        public Long getDepartmentId() { return departmentId; }
        public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }
        public Long getAssignedByUserId() { return assignedByUserId; }
        public void setAssignedByUserId(Long assignedByUserId) { this.assignedByUserId = assignedByUserId; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
        public Instant getAssignedAt() { return assignedAt; }
        public void setAssignedAt(Instant assignedAt) { this.assignedAt = assignedAt; }
    }

    @Entity
    @Table(name = "issue_comments")
    public static class IssueCommentEntity {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(name = "issue_id", nullable = false)
        private Long issueId;

        @Column(name = "author_user_id", nullable = false)
        private Long authorUserId;

        @Column(nullable = false, columnDefinition = "TEXT")
        private String body;

        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getIssueId() { return issueId; }
        public void setIssueId(Long issueId) { this.issueId = issueId; }
        public Long getAuthorUserId() { return authorUserId; }
        public void setAuthorUserId(Long authorUserId) { this.authorUserId = authorUserId; }
        public String getBody() { return body; }
        public void setBody(String body) { this.body = body; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity
    @Table(name = "issue_internal_notes")
    public static class IssueInternalNoteEntity {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(name = "issue_id", nullable = false)
        private Long issueId;

        @Column(name = "author_user_id", nullable = false)
        private Long authorUserId;

        @Column(nullable = false, columnDefinition = "TEXT")
        private String note;

        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getIssueId() { return issueId; }
        public void setIssueId(Long issueId) { this.issueId = issueId; }
        public Long getAuthorUserId() { return authorUserId; }
        public void setAuthorUserId(Long authorUserId) { this.authorUserId = authorUserId; }
        public String getNote() { return note; }
        public void setNote(String note) { this.note = note; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity
    @Table(name = "issue_feedback")
    public static class IssueFeedbackEntity {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(name = "issue_id", nullable = false, unique = true)
        private Long issueId;

        @Column(name = "citizen_id", nullable = false)
        private Long citizenId;

        @Column(name = "confirmed_resolved", nullable = false)
        private boolean confirmedResolved;

        @Column(nullable = false)
        private Integer rating;

        @Column(name = "feedback_text", length = 1000)
        private String feedbackText;

        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getIssueId() { return issueId; }
        public void setIssueId(Long issueId) { this.issueId = issueId; }
        public Long getCitizenId() { return citizenId; }
        public void setCitizenId(Long citizenId) { this.citizenId = citizenId; }
        public boolean isConfirmedResolved() { return confirmedResolved; }
        public void setConfirmedResolved(boolean confirmedResolved) { this.confirmedResolved = confirmedResolved; }
        public Integer getRating() { return rating; }
        public void setRating(Integer rating) { this.rating = rating; }
        public String getFeedbackText() { return feedbackText; }
        public void setFeedbackText(String feedbackText) { this.feedbackText = feedbackText; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity
    @Table(name = "notifications")
    public static class NotificationEntity {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(name = "recipient_user_id", nullable = false)
        private Long recipientUserId;

        @Column(nullable = false, length = 180)
        private String title;

        @Column(nullable = false, length = 600)
        private String message;

        @Column(nullable = false, length = 40)
        private String type;

        @Column(name = "related_issue_id")
        private Long relatedIssueId;

        @Column(name = "is_read", nullable = false)
        private boolean read = false;

        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getRecipientUserId() { return recipientUserId; }
        public void setRecipientUserId(Long recipientUserId) { this.recipientUserId = recipientUserId; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        public Long getRelatedIssueId() { return relatedIssueId; }
        public void setRelatedIssueId(Long relatedIssueId) { this.relatedIssueId = relatedIssueId; }
        public boolean isRead() { return read; }
        public void setRead(boolean read) { this.read = read; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity
    @Table(name = "announcements")
    public static class AnnouncementEntity {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(nullable = false, length = 180)
        private String title;

        @Column(nullable = false, length = 1000)
        private String message;

        @Column(nullable = false, length = 20)
        private String severity = "INFO";

        @Column(nullable = false)
        private boolean active = true;

        @Column(name = "created_by_user_id", nullable = false)
        private Long createdByUserId;

        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public String getSeverity() { return severity; }
        public void setSeverity(String severity) { this.severity = severity; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
        public Long getCreatedByUserId() { return createdByUserId; }
        public void setCreatedByUserId(Long createdByUserId) { this.createdByUserId = createdByUserId; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity
    @Table(name = "contact_messages")
    public static class ContactMessageEntity {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(name = "reference_code", nullable = false, unique = true, length = 40)
        private String referenceCode;

        @Column(nullable = false, length = 120)
        private String name;

        @Column(nullable = false, length = 160)
        private String email;

        @Column(nullable = false, length = 200)
        private String subject;

        @Column(nullable = false, columnDefinition = "TEXT")
        private String message;

        @Column(nullable = false, length = 20)
        private String status = "NEW";

        @Column(name = "admin_reply", length = 1000)
        private String adminReply;

        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        @Column(name = "updated_at", nullable = false)
        private Instant updatedAt = Instant.now();

        @PreUpdate
        public void preUpdate() { this.updatedAt = Instant.now(); }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getReferenceCode() { return referenceCode; }
        public void setReferenceCode(String referenceCode) { this.referenceCode = referenceCode; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getSubject() { return subject; }
        public void setSubject(String subject) { this.subject = subject; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getAdminReply() { return adminReply; }
        public void setAdminReply(String adminReply) { this.adminReply = adminReply; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
        public Instant getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
    }

    @Entity
    @Table(name = "admin_audit_logs")
    public static class AdminAuditLogEntity {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(name = "actor_user_id")
        private Long actorUserId;

        @Column(nullable = false, length = 80)
        private String action;

        @Column(name = "entity_type", nullable = false, length = 60)
        private String entityType;

        @Column(name = "entity_id")
        private Long entityId;

        @Column(length = 1000)
        private String details;

        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getActorUserId() { return actorUserId; }
        public void setActorUserId(Long actorUserId) { this.actorUserId = actorUserId; }
        public String getAction() { return action; }
        public void setAction(String action) { this.action = action; }
        public String getEntityType() { return entityType; }
        public void setEntityType(String entityType) { this.entityType = entityType; }
        public Long getEntityId() { return entityId; }
        public void setEntityId(Long entityId) { this.entityId = entityId; }
        public String getDetails() { return details; }
        public void setDetails(String details) { this.details = details; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }
}
