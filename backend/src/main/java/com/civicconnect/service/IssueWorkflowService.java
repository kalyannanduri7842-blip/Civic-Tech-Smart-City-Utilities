package com.civicconnect.service;

import com.civicconnect.dto.CivicDtos.*;
import com.civicconnect.entity.CivicEntities.*;
import com.civicconnect.entity.IdentityEntities.UploadedFileEntity;
import com.civicconnect.entity.IdentityEntities.UserEntity;
import com.civicconnect.repository.CivicRepositories.*;
import com.civicconnect.security.GlobalExceptionHandler.ApiException;
import jakarta.persistence.criteria.Predicate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.time.Instant;
import java.time.YearMonth;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class IssueWorkflowService {

    private static final Map<String, Set<String>> ALLOWED_TRANSITIONS = Map.of(
        "SUBMITTED", Set.of("VERIFIED", "ASSIGNED", "REJECTED"),
        "VERIFIED", Set.of("ASSIGNED", "IN_PROGRESS", "REJECTED"),
        "ASSIGNED", Set.of("IN_PROGRESS", "RESOLVED", "REJECTED"),
        "IN_PROGRESS", Set.of("RESOLVED", "ASSIGNED", "REJECTED"),
        "RESOLVED", Set.of("CLOSED", "REOPENED"),
        "REOPENED", Set.of("VERIFIED", "ASSIGNED", "IN_PROGRESS", "RESOLVED", "REJECTED"),
        "REJECTED", Set.of("REOPENED"),
        "CLOSED", Set.of()
    );

    private final IssueRepository issueRepo;
    private final IssueCategoryRepository catRepo;
    private final DepartmentRepository deptRepo;
    private final UserRepository userRepo;
    private final UploadedFileRepository fileRepo;
    private final IssuePhotoRepository photoRepo;
    private final IssueResolutionPhotoRepository resPhotoRepo;
    private final IssueStatusHistoryRepository historyRepo;
    private final DepartmentAssignmentRepository assignRepo;
    private final IssueCommentRepository commentRepo;
    private final IssueInternalNoteRepository noteRepo;
    private final IssueFeedbackRepository feedbackRepo;
    private final AnnouncementRepository announcementRepo;
    private final FileStorageService fileStorage;
    private final NotificationAndAuditService notifAudit;
    private final int maxSubmitPerHour;

    public IssueWorkflowService(
        IssueRepository issueRepo,
        IssueCategoryRepository catRepo,
        DepartmentRepository deptRepo,
        UserRepository userRepo,
        UploadedFileRepository fileRepo,
        IssuePhotoRepository photoRepo,
        IssueResolutionPhotoRepository resPhotoRepo,
        IssueStatusHistoryRepository historyRepo,
        DepartmentAssignmentRepository assignRepo,
        IssueCommentRepository commentRepo,
        IssueInternalNoteRepository noteRepo,
        IssueFeedbackRepository feedbackRepo,
        AnnouncementRepository announcementRepo,
        FileStorageService fileStorage,
        NotificationAndAuditService notifAudit,
        @Value("${civicconnect.rate-limit.issue-submit-max-per-hour:25}") int maxSubmitPerHour
    ) {
        this.issueRepo = issueRepo;
        this.catRepo = catRepo;
        this.deptRepo = deptRepo;
        this.userRepo = userRepo;
        this.fileRepo = fileRepo;
        this.photoRepo = photoRepo;
        this.resPhotoRepo = resPhotoRepo;
        this.historyRepo = historyRepo;
        this.assignRepo = assignRepo;
        this.commentRepo = commentRepo;
        this.noteRepo = noteRepo;
        this.feedbackRepo = feedbackRepo;
        this.announcementRepo = announcementRepo;
        this.fileStorage = fileStorage;
        this.notifAudit = notifAudit;
        this.maxSubmitPerHour = maxSubmitPerHour;
    }

    @Transactional
    public IssueDetailDto createIssue(String citizenEmail, IssueCreateRequest req) {
        UserEntity citizen = getUser(citizenEmail);
        long recentCount = issueRepo.countByCitizenIdAndReportedAtAfter(citizen.getId(), Instant.now().minus(1, ChronoUnit.HOURS));
        if (recentCount >= maxSubmitPerHour) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Hourly complaint submission limit reached. Please wait before submitting more.");
        }

        IssueCategoryEntity cat = catRepo.findById(req.categoryId())
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Selected category does not exist."));
        if (!cat.isActive()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Selected category is currently inactive.");
        }

        String guardHash = buildDuplicateHash(citizen.getId(), cat.getId(), req.title(), req.latitude(), req.longitude(), req.idempotencyKey());
        if (issueRepo.existsByDuplicateGuardHashAndReportedAtAfter(guardHash, Instant.now().minus(10, ChronoUnit.MINUTES))) {
            throw new ApiException(HttpStatus.CONFLICT, "Duplicate submission prevented: a matching complaint was recently submitted at this pin.");
        }

        IssueEntity issue = new IssueEntity();
        issue.setComplaintCode(generateUniqueComplaintCode());
        issue.setCitizenId(citizen.getId());
        issue.setCategoryId(cat.getId());
        issue.setTitle(req.title().trim());
        issue.setDescription(req.description().trim());
        issue.setPriority(req.priority());
        issue.setStatus("SUBMITTED");
        issue.setLatitude(req.latitude().setScale(7, RoundingMode.HALF_UP));
        issue.setLongitude(req.longitude().setScale(7, RoundingMode.HALF_UP));
        issue.setAddress(req.address().trim());
        issue.setNeighborhood(req.neighborhood().trim());
        issue.setCity(req.city().trim());
        issue.setLandmark(req.landmark() != null ? req.landmark().trim() : null);
        issue.setPublicUpdateSummary("Complaint received and queued for municipal verification.");
        issue.setDuplicateGuardHash(guardHash);
        Instant now = Instant.now();
        issue.setReportedAt(now);
        issue.setDueAt(now.plus(72, ChronoUnit.HOURS));
        issue = issueRepo.save(issue);

        if (req.photoFileIds() != null && !req.photoFileIds().isEmpty()) {
            int order = 0;
            for (Long fid : req.photoFileIds()) {
                UploadedFileEntity uf = fileRepo.findById(fid)
                    .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Uploaded photo not found."));
                if (!citizen.getId().equals(uf.getOwnerUserId())) {
                    throw new ApiException(HttpStatus.FORBIDDEN, "Cannot attach another user's uploaded file.");
                }
                IssuePhotoEntity ip = new IssuePhotoEntity();
                ip.setIssueId(issue.getId());
                ip.setFileId(uf.getId());
                ip.setCaption("Reported photo #" + (++order));
                ip.setSortOrder(order);
                photoRepo.save(ip);
            }
        }

        recordHistory(issue.getId(), null, "SUBMITTED", citizen.getId(),
            "Issue pinned at " + issue.getNeighborhood() + ", " + issue.getCity(), null);

        notifAudit.notifyUser(
            citizen.getId(),
            "Complaint Received: " + issue.getComplaintCode(),
            "Your issue \"" + issue.getTitle() + "\" has been logged and pinned on the city map.",
            "ISSUE_SUBMITTED",
            issue.getId()
        );
        boolean urgent = "HIGH".equals(issue.getPriority()) || "CRITICAL".equals(issue.getPriority());
        notifAudit.notifyAdmins(
            (urgent ? "[High Priority] " : "") + "New Complaint " + issue.getComplaintCode(),
            cat.getName() + " reported in " + issue.getNeighborhood() + ": " + issue.getTitle(),
            urgent ? "HIGH_PRIORITY_COMPLAINT" : "NEW_COMPLAINT",
            issue.getId()
        );

        return toDetailDto(issue, true);
    }

    public List<PublicIssueSummaryDto> searchPublicIssues(
        Long categoryId, String status, String priority, Long departmentId,
        Instant fromDate, Instant toDate, String q
    ) {
        return queryIssues(categoryId, status, priority, departmentId, fromDate, toDate, q)
            .stream().map(this::toPublicSummary).toList();
    }

    private List<IssueEntity> queryIssues(
        Long categoryId, String status, String priority, Long departmentId,
        Instant fromDate, Instant toDate, String q
    ) {
        Specification<IssueEntity> spec = (root, query, cb) -> {
            List<Predicate> preds = new ArrayList<>();
            if (categoryId != null) preds.add(cb.equal(root.get("categoryId"), categoryId));
            String st = blankToNull(status);
            if (st != null) preds.add(cb.equal(root.get("status"), st));
            String pr = blankToNull(priority);
            if (pr != null) preds.add(cb.equal(root.get("priority"), pr));
            if (departmentId != null) preds.add(cb.equal(root.get("assignedDepartmentId"), departmentId));
            if (fromDate != null) preds.add(cb.greaterThanOrEqualTo(root.get("reportedAt"), fromDate));
            if (toDate != null) preds.add(cb.lessThanOrEqualTo(root.get("reportedAt"), toDate));
            String term = blankToNull(q);
            if (term != null) {
                String pattern = "%" + term.toLowerCase() + "%";
                preds.add(cb.or(
                    cb.like(cb.lower(root.get("title")), pattern),
                    cb.like(cb.lower(root.get("complaintCode")), pattern),
                    cb.like(cb.lower(root.get("neighborhood")), pattern),
                    cb.like(cb.lower(root.get("address")), pattern)
                ));
            }
            return cb.and(preds.toArray(new Predicate[0]));
        };
        return issueRepo.findAll(spec, Sort.by(Sort.Direction.DESC, "reportedAt"));
    }

    public PublicIssueSummaryDto getPublicIssue(Long id) {
        IssueEntity issue = getIssue(id);
        return toPublicSummary(issue);
    }

    public IssueDetailDto getPublicIssueFullNonSensitive(Long id) {
        IssueEntity issue = getIssue(id);
        return toDetailDto(issue, false);
    }

    public List<PublicIssueSummaryDto> listCitizenIssues(String citizenEmail) {
        UserEntity citizen = getUser(citizenEmail);
        return issueRepo.findByCitizenIdOrderByReportedAtDesc(citizen.getId())
            .stream().map(this::toPublicSummary).toList();
    }

    public IssueDetailDto getIssueForCitizen(String citizenEmail, Long issueId) {
        UserEntity citizen = getUser(citizenEmail);
        IssueEntity issue = getIssue(issueId);
        if (!issue.getCitizenId().equals(citizen.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only view full private details for your own complaints.");
        }
        return toDetailDto(issue, false);
    }

    @Transactional
    public CommentDto addComment(String actorEmail, Long issueId, CommentRequest req, boolean allowAnyIssueForAdmin) {
        UserEntity actor = getUser(actorEmail);
        IssueEntity issue = getIssue(issueId);
        if (!allowAnyIssueForAdmin && !issue.getCitizenId().equals(actor.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only the reporting citizen or an admin can comment on this issue.");
        }
        IssueCommentEntity c = new IssueCommentEntity();
        c.setIssueId(issue.getId());
        c.setAuthorUserId(actor.getId());
        c.setBody(req.body().trim());
        c = commentRepo.save(c);

        if ("ADMIN".equals(actor.getRole().getName())) {
            notifAudit.notifyUser(
                issue.getCitizenId(),
                "Admin Response on " + issue.getComplaintCode(),
                "An administrator posted an update on \"" + issue.getTitle() + "\".",
                "ADMIN_COMMENT",
                issue.getId()
            );
        } else {
            notifAudit.notifyAdmins(
                "Citizen Comment on " + issue.getComplaintCode(),
                actor.getFullName() + " commented on \"" + issue.getTitle() + "\".",
                "CITIZEN_COMMENT",
                issue.getId()
            );
        }

        return new CommentDto(c.getId(), actor.getFullName(), actor.getRole().getName(), c.getBody(), c.getCreatedAt());
    }

    @Transactional
    public IssueDetailDto reopenByCitizen(String citizenEmail, Long issueId, ReopenRequest req) {
        UserEntity citizen = getUser(citizenEmail);
        IssueEntity issue = getIssue(issueId);
        if (!issue.getCitizenId().equals(citizen.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only reopen your own complaints.");
        }
        if (!"RESOLVED".equals(issue.getStatus()) && !"REJECTED".equals(issue.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only RESOLVED or REJECTED issues are eligible for reopening.");
        }
        String prev = issue.getStatus();
        issue.setStatus("REOPENED");
        issue.setResolvedAt(null);
        issue.setPublicUpdateSummary("Reopened by citizen: " + req.reason().trim());
        issueRepo.save(issue);

        recordHistory(issue.getId(), prev, "REOPENED", citizen.getId(), req.reason().trim(), null);

        notifAudit.notifyUser(
            citizen.getId(),
            "Complaint Reopened: " + issue.getComplaintCode(),
            "Your request to reopen \"" + issue.getTitle() + "\" has been logged for re-inspection.",
            "ISSUE_REOPENED",
            issue.getId()
        );
        notifAudit.notifyAdmins(
            "Complaint Reopened: " + issue.getComplaintCode(),
            citizen.getFullName() + " reopened \"" + issue.getTitle() + "\": " + req.reason().trim(),
            "ISSUE_REOPENED",
            issue.getId()
        );

        return toDetailDto(issue, false);
    }

    @Transactional
    public FeedbackDto submitFeedback(String citizenEmail, Long issueId, FeedbackRequest req) {
        UserEntity citizen = getUser(citizenEmail);
        IssueEntity issue = getIssue(issueId);
        if (!issue.getCitizenId().equals(citizen.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only rate resolutions for your own complaints.");
        }
        if (!"RESOLVED".equals(issue.getStatus()) && !"CLOSED".equals(issue.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Feedback can only be submitted once the issue is RESOLVED.");
        }
        if (feedbackRepo.findByIssueId(issueId).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "Feedback has already been submitted for this resolution.");
        }

        IssueFeedbackEntity fb = new IssueFeedbackEntity();
        fb.setIssueId(issue.getId());
        fb.setCitizenId(citizen.getId());
        fb.setConfirmedResolved(req.confirmedResolved());
        fb.setRating(req.rating());
        fb.setFeedbackText(req.feedbackText() != null ? req.feedbackText().trim() : null);
        fb = feedbackRepo.save(fb);

        notifAudit.notifyAdmins(
            "New Citizen Feedback: " + issue.getComplaintCode(),
            "Rated " + req.rating() + "/5 (" + (req.confirmedResolved() ? "Confirmed Resolved" : "Needs Review") + ").",
            "CITIZEN_FEEDBACK",
            issue.getId()
        );

        return new FeedbackDto(fb.getId(), fb.getIssueId(), fb.isConfirmedResolved(), fb.getRating(), fb.getFeedbackText(), fb.getCreatedAt());
    }

    public List<IssueDetailDto> listAllForAdmin(
        Long categoryId, String status, String priority, Long departmentId,
        Instant fromDate, Instant toDate, String q
    ) {
        return queryIssues(categoryId, status, priority, departmentId, fromDate, toDate, q)
            .stream().map(i -> toDetailDto(i, true)).toList();
    }

    public IssueDetailDto getIssueForAdmin(Long issueId) {
        return toDetailDto(getIssue(issueId), true);
    }

    @Transactional
    public IssueDetailDto adminUpdateStatus(String adminEmail, Long issueId, AdminVerifyOrStatusRequest req) {
        UserEntity admin = getUser(adminEmail);
        IssueEntity issue = getIssue(issueId);
        String current = issue.getStatus();
        String next = req.status();

        if (current.equals(next)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Issue is already in status " + next + ".");
        }
        Set<String> allowed = ALLOWED_TRANSITIONS.getOrDefault(current, Set.of());
        if (!allowed.contains(next)) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                "Invalid status transition from " + current + " to " + next + ".");
        }
        if ("ASSIGNED".equals(next) && req.departmentId() == null && issue.getAssignedDepartmentId() == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please choose a municipal department when setting status to ASSIGNED.");
        }

        if (req.departmentId() != null) {
            assignDeptInternal(issue, req.departmentId(), admin.getId(), req.publicRemarks());
        }
        if (req.priority() != null) {
            issue.setPriority(req.priority());
        }

        issue.setStatus(next);
        Instant now = Instant.now();
        if ("ASSIGNED".equals(next) && issue.getAssignedAt() == null) issue.setAssignedAt(now);
        if ("RESOLVED".equals(next)) issue.setResolvedAt(now);
        if ("CLOSED".equals(next)) {
            if (issue.getResolvedAt() == null) issue.setResolvedAt(now);
            issue.setClosedAt(now);
        }
        if ("REOPENED".equals(next)) issue.setResolvedAt(null);

        String pubRemark = (req.publicRemarks() != null && !req.publicRemarks().isBlank())
            ? req.publicRemarks().trim()
            : defaultPublicRemark(next);
        issue.setPublicUpdateSummary(pubRemark);
        issueRepo.save(issue);

        recordHistory(issue.getId(), current, next, admin.getId(), pubRemark, req.internalRemarks());
        notifAudit.logAdminAction(admin.getId(), "ISSUE_STATUS_" + next, "ISSUE", issue.getId(),
            issue.getComplaintCode() + ": " + current + " -> " + next + " (" + pubRemark + ")");

        notifAudit.notifyUser(
            issue.getCitizenId(),
            "Status Updated: " + issue.getComplaintCode() + " (" + next.replace('_', ' ') + ")",
            pubRemark,
            "STATUS_" + next,
            issue.getId()
        );

        return toDetailDto(issue, true);
    }

    @Transactional
    public IssueDetailDto adminAssignDepartment(String adminEmail, Long issueId, AssignDepartmentRequest req) {
        UserEntity admin = getUser(adminEmail);
        IssueEntity issue = getIssue(issueId);
        String prev = issue.getStatus();
        DepartmentEntity dept = assignDeptInternal(issue, req.departmentId(), admin.getId(), req.publicRemarks());

        if ("SUBMITTED".equals(prev) || "VERIFIED".equals(prev) || "REOPENED".equals(prev)) {
            issue.setStatus("ASSIGNED");
        }
        String remark = (req.publicRemarks() != null && !req.publicRemarks().isBlank())
            ? req.publicRemarks().trim()
            : "Assigned to " + dept.getName() + " (SLA: " + dept.getSlaHours() + " hrs).";
        issue.setPublicUpdateSummary(remark);
        issueRepo.save(issue);

        recordHistory(issue.getId(), prev, issue.getStatus(), admin.getId(), remark, req.internalRemarks());
        notifAudit.logAdminAction(admin.getId(), "ASSIGN_DEPARTMENT", "ISSUE", issue.getId(),
            issue.getComplaintCode() + " -> " + dept.getName());

        notifAudit.notifyUser(
            issue.getCitizenId(),
            "Department Assigned: " + issue.getComplaintCode(),
            "Assigned to " + dept.getName() + ". " + remark,
            "DEPARTMENT_ASSIGNED",
            issue.getId()
        );

        return toDetailDto(issue, true);
    }

    @Transactional
    public IssueDetailDto adminUpdatePriority(String adminEmail, Long issueId, PriorityUpdateRequest req) {
        UserEntity admin = getUser(adminEmail);
        IssueEntity issue = getIssue(issueId);
        String oldPrio = issue.getPriority();
        issue.setPriority(req.priority());
        issueRepo.save(issue);
        notifAudit.logAdminAction(admin.getId(), "PRIORITY_UPDATE", "ISSUE", issue.getId(),
            issue.getComplaintCode() + ": " + oldPrio + " -> " + req.priority());
        return toDetailDto(issue, true);
    }

    @Transactional
    public InternalNoteDto addInternalNote(String adminEmail, Long issueId, InternalNoteRequest req) {
        UserEntity admin = getUser(adminEmail);
        IssueEntity issue = getIssue(issueId);
        IssueInternalNoteEntity note = new IssueInternalNoteEntity();
        note.setIssueId(issue.getId());
        note.setAuthorUserId(admin.getId());
        note.setNote(req.note().trim());
        note = noteRepo.save(note);
        notifAudit.logAdminAction(admin.getId(), "ADD_INTERNAL_NOTE", "ISSUE", issue.getId(), issue.getComplaintCode());
        return new InternalNoteDto(note.getId(), admin.getFullName(), note.getNote(), note.getCreatedAt());
    }

    @Transactional
    public PhotoDto addResolutionPhoto(String adminEmail, Long issueId, MultipartFile file, String caption) {
        UserEntity admin = getUser(adminEmail);
        IssueEntity issue = getIssue(issueId);
        UploadedFileEntity uf = fileStorage.storeImage(file, admin.getId(), "RESOLUTION_PHOTO");
        IssueResolutionPhotoEntity rp = new IssueResolutionPhotoEntity();
        rp.setIssueId(issue.getId());
        rp.setFileId(uf.getId());
        rp.setUploadedByUserId(admin.getId());
        rp.setCaption(caption != null && !caption.isBlank() ? caption.trim() : "Resolution verification photo");
        rp = resPhotoRepo.save(rp);
        notifAudit.logAdminAction(admin.getId(), "UPLOAD_RESOLUTION_PHOTO", "ISSUE", issue.getId(), uf.getOriginalFilename());
        return new PhotoDto(uf.getId(), "/api/v1/files/issue/" + uf.getSafeStorageKey(), uf.getOriginalFilename(), rp.getCaption(), rp.getCreatedAt());
    }

    public PublicStatsDto getPublicStats() {
        List<IssueEntity> all = issueRepo.findAllByOrderByReportedAtDesc();
        long total = all.size();
        long resolved = all.stream().filter(i -> "RESOLVED".equals(i.getStatus()) || "CLOSED".equals(i.getStatus())).count();
        long inProgress = all.stream().filter(i -> "IN_PROGRESS".equals(i.getStatus()) || "ASSIGNED".equals(i.getStatus())).count();
        long pending = total - resolved - inProgress;
        double avgHours = computeAvgResolutionHours(all);

        List<IssueCategoryEntity> cats = catRepo.findAllByOrderByIdAsc();
        Map<Long, Long> catCounts = new HashMap<>();
        for (IssueEntity i : all) {
            catCounts.merge(i.getCategoryId(), 1L, Long::sum);
        }
        Map<Long, DepartmentEntity> deptMap = mapDepartments();
        List<CategoryDto> categoryDtos = cats.stream().map(c -> new CategoryDto(
            c.getId(), c.getSlug(), c.getName(), c.getDescription(), c.getIconKey(), c.getColorHex(),
            c.getDefaultDepartmentId(),
            c.getDefaultDepartmentId() != null && deptMap.containsKey(c.getDefaultDepartmentId())
                ? deptMap.get(c.getDefaultDepartmentId()).getName() : null,
            c.isActive(),
            catCounts.getOrDefault(c.getId(), 0L)
        )).toList();

        List<PublicIssueSummaryDto> recent = all.stream().limit(6).map(this::toPublicSummary).toList();
        List<AnnouncementDto> anns = announcementRepo.findByActiveTrueOrderByCreatedAtDesc().stream()
            .map(a -> new AnnouncementDto(a.getId(), a.getTitle(), a.getMessage(), a.getSeverity(), a.isActive(), a.getCreatedAt()))
            .toList();

        return new PublicStatsDto(
            total, resolved, pending, inProgress,
            deptRepo.count(), cats.size(), avgHours,
            recent, categoryDtos, anns
        );
    }

    public AdminAnalyticsDto getAdminAnalytics() {
        List<IssueEntity> all = issueRepo.findAllByOrderByReportedAtDesc();
        Instant now = Instant.now();

        long total = all.size();
        long pending = all.stream().filter(i -> "SUBMITTED".equals(i.getStatus()) || "VERIFIED".equals(i.getStatus())).count();
        long assigned = all.stream().filter(i -> "ASSIGNED".equals(i.getStatus())).count();
        long inProgress = all.stream().filter(i -> "IN_PROGRESS".equals(i.getStatus())).count();
        long resolved = all.stream().filter(i -> "RESOLVED".equals(i.getStatus()) || "CLOSED".equals(i.getStatus())).count();
        long reopened = all.stream().filter(i -> "REOPENED".equals(i.getStatus())).count();
        long overdue = all.stream().filter(i ->
            i.getDueAt() != null && i.getDueAt().isBefore(now)
                && !"RESOLVED".equals(i.getStatus()) && !"CLOSED".equals(i.getStatus()) && !"REJECTED".equals(i.getStatus())
        ).count();
        double avgHours = computeAvgResolutionHours(all);
        long totalCitizens = userRepo.findByRole_Name("CITIZEN").size();

        Map<Long, IssueCategoryEntity> catMap = mapCategories();
        Map<String, Long> byCatMap = new LinkedHashMap<>();
        catMap.values().forEach(c -> byCatMap.put(c.getName(), 0L));
        all.forEach(i -> {
            IssueCategoryEntity c = catMap.get(i.getCategoryId());
            if (c != null) byCatMap.merge(c.getName(), 1L, Long::sum);
        });
        List<Map<String, Object>> byCategory = byCatMap.entrySet().stream()
            .map(e -> Map.<String, Object>of("name", e.getKey(), "count", e.getValue()))
            .toList();

        List<String> statuses = List.of("SUBMITTED", "VERIFIED", "ASSIGNED", "IN_PROGRESS", "RESOLVED", "CLOSED", "REOPENED", "REJECTED");
        List<Map<String, Object>> byStatus = statuses.stream().map(st -> Map.<String, Object>of(
            "status", st,
            "count", all.stream().filter(i -> st.equals(i.getStatus())).count()
        )).toList();

        Map<YearMonth, long[]> monthlyMap = new TreeMap<>();
        for (int k = 5; k >= 0; k--) {
            monthlyMap.put(YearMonth.from(now.atZone(ZoneOffset.UTC)).minusMonths(k), new long[]{0, 0});
        }
        for (IssueEntity i : all) {
            YearMonth ym = YearMonth.from(i.getReportedAt().atZone(ZoneOffset.UTC));
            monthlyMap.computeIfAbsent(ym, k -> new long[]{0, 0})[0]++;
            if ("RESOLVED".equals(i.getStatus()) || "CLOSED".equals(i.getStatus())) {
                monthlyMap.get(ym)[1]++;
            }
        }
        List<Map<String, Object>> monthlyTrends = monthlyMap.entrySet().stream().map(e -> Map.<String, Object>of(
            "month", e.getKey().toString(),
            "reported", e.getValue()[0],
            "resolved", e.getValue()[1]
        )).toList();

        List<Map<String, Object>> deptPerf = deptRepo.findAllByOrderByNameAsc().stream().map(d -> {
            List<IssueEntity> deptIssues = all.stream().filter(i -> d.getId().equals(i.getAssignedDepartmentId())).toList();
            long dResolved = deptIssues.stream().filter(i -> "RESOLVED".equals(i.getStatus()) || "CLOSED".equals(i.getStatus())).count();
            return Map.<String, Object>of(
                "department", d.getName(),
                "total", deptIssues.size(),
                "resolved", dResolved,
                "open", deptIssues.size() - dResolved,
                "avgHours", computeAvgResolutionHours(deptIssues)
            );
        }).toList();

        Map<String, Long> locCounts = new LinkedHashMap<>();
        all.forEach(i -> locCounts.merge(i.getNeighborhood(), 1L, Long::sum));
        List<Map<String, Object>> byLocality = locCounts.entrySet().stream()
            .sorted((a, b) -> Long.compare(b.getValue(), a.getValue()))
            .limit(8)
            .map(e -> Map.<String, Object>of("locality", e.getKey(), "count", e.getValue()))
            .toList();

        List<Map<String, Object>> highPrio = all.stream()
            .filter(i -> "HIGH".equals(i.getPriority()) || "CRITICAL".equals(i.getPriority()))
            .filter(i -> !"RESOLVED".equals(i.getStatus()) && !"CLOSED".equals(i.getStatus()))
            .limit(10)
            .map(i -> Map.<String, Object>of(
                "id", i.getId(),
                "complaintCode", i.getComplaintCode(),
                "title", i.getTitle(),
                "priority", i.getPriority(),
                "status", i.getStatus(),
                "neighborhood", i.getNeighborhood()
            )).toList();

        return new AdminAnalyticsDto(
            total, pending, assigned, inProgress, resolved, reopened, overdue, avgHours, totalCitizens,
            byCategory, byStatus, monthlyTrends, deptPerf, byLocality, highPrio
        );
    }

    public String exportCsv() {
        List<IssueEntity> all = issueRepo.findAllByOrderByReportedAtDesc();
        Map<Long, IssueCategoryEntity> cats = mapCategories();
        Map<Long, DepartmentEntity> depts = mapDepartments();
        StringBuilder sb = new StringBuilder("ComplaintCode,Title,Category,Priority,Status,Department,Neighborhood,City,Latitude,Longitude,ReportedAt,ResolvedAt\n");
        for (IssueEntity i : all) {
            String cat = cats.containsKey(i.getCategoryId()) ? cats.get(i.getCategoryId()).getName() : "";
            String dept = i.getAssignedDepartmentId() != null && depts.containsKey(i.getAssignedDepartmentId())
                ? depts.get(i.getAssignedDepartmentId()).getName() : "Unassigned";
            sb.append(csvCell(i.getComplaintCode())).append(',')
              .append(csvCell(i.getTitle())).append(',')
              .append(csvCell(cat)).append(',')
              .append(csvCell(i.getPriority())).append(',')
              .append(csvCell(i.getStatus())).append(',')
              .append(csvCell(dept)).append(',')
              .append(csvCell(i.getNeighborhood())).append(',')
              .append(csvCell(i.getCity())).append(',')
              .append(i.getLatitude()).append(',')
              .append(i.getLongitude()).append(',')
              .append(i.getReportedAt()).append(',')
              .append(i.getResolvedAt() != null ? i.getResolvedAt() : "").append('\n');
        }
        return sb.toString();
    }

    private DepartmentEntity assignDeptInternal(IssueEntity issue, Long departmentId, Long adminId, String notes) {
        DepartmentEntity dept = deptRepo.findById(departmentId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Department not found."));
        if (!dept.isActive()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot assign an inactive department.");
        }
        issue.setAssignedDepartmentId(dept.getId());
        if (issue.getAssignedAt() == null) issue.setAssignedAt(Instant.now());
        if (dept.getSlaHours() != null) {
            issue.setDueAt(Instant.now().plus(dept.getSlaHours(), ChronoUnit.HOURS));
        }

        DepartmentAssignmentEntity da = new DepartmentAssignmentEntity();
        da.setIssueId(issue.getId());
        da.setDepartmentId(dept.getId());
        da.setAssignedByUserId(adminId);
        da.setNotes(notes);
        assignRepo.save(da);
        return dept;
    }

    private void recordHistory(Long issueId, String prev, String next, Long userId, String pubRemark, String intRemark) {
        IssueStatusHistoryEntity h = new IssueStatusHistoryEntity();
        h.setIssueId(issueId);
        h.setPreviousStatus(prev);
        h.setNewStatus(next);
        h.setChangedByUserId(userId);
        h.setPublicRemarks(pubRemark);
        h.setInternalRemarks(intRemark);
        historyRepo.save(h);
    }

    public PublicIssueSummaryDto toPublicSummary(IssueEntity i) {
        IssueCategoryEntity cat = catRepo.findById(i.getCategoryId()).orElse(null);
        DepartmentEntity dept = i.getAssignedDepartmentId() != null ? deptRepo.findById(i.getAssignedDepartmentId()).orElse(null) : null;
        String firstPhoto = photoRepo.findByIssueIdOrderBySortOrderAscIdAsc(i.getId()).stream()
            .findFirst()
            .flatMap(p -> fileRepo.findById(p.getFileId()))
            .map(uf -> "/api/v1/files/issue/" + uf.getSafeStorageKey())
            .orElse(null);
        return new PublicIssueSummaryDto(
            i.getId(), i.getComplaintCode(), i.getTitle(), i.getDescription(),
            i.getCategoryId(),
            cat != null ? cat.getSlug() : "other",
            cat != null ? cat.getName() : "Other",
            cat != null ? cat.getIconKey() : "alert",
            cat != null ? cat.getColorHex() : "#475569",
            i.getPriority(), i.getStatus(), i.getLatitude(), i.getLongitude(),
            i.getNeighborhood(), i.getCity(), i.getLandmark(),
            i.getNeighborhood() + ", " + i.getCity(),
            i.getAssignedDepartmentId(),
            dept != null ? dept.getName() : null,
            i.getPublicUpdateSummary(),
            firstPhoto,
            i.getReportedAt(), i.getResolvedAt(), i.getUpdatedAt()
        );
    }

    private IssueDetailDto toDetailDto(IssueEntity i, boolean includeAdminFields) {
        IssueCategoryEntity cat = catRepo.findById(i.getCategoryId()).orElse(null);
        DepartmentEntity dept = i.getAssignedDepartmentId() != null ? deptRepo.findById(i.getAssignedDepartmentId()).orElse(null) : null;
        UserEntity citizen = userRepo.findById(i.getCitizenId()).orElse(null);

        List<PhotoDto> photos = photoRepo.findByIssueIdOrderBySortOrderAscIdAsc(i.getId()).stream()
            .map(p -> fileRepo.findById(p.getFileId()).map(uf ->
                new PhotoDto(uf.getId(), "/api/v1/files/issue/" + uf.getSafeStorageKey(), uf.getOriginalFilename(), p.getCaption(), p.getCreatedAt())
            ).orElse(null))
            .filter(Objects::nonNull).toList();

        List<PhotoDto> resPhotos = resPhotoRepo.findByIssueIdOrderByCreatedAtAsc(i.getId()).stream()
            .map(p -> fileRepo.findById(p.getFileId()).map(uf ->
                new PhotoDto(uf.getId(), "/api/v1/files/issue/" + uf.getSafeStorageKey(), uf.getOriginalFilename(), p.getCaption(), p.getCreatedAt())
            ).orElse(null))
            .filter(Objects::nonNull).toList();

        List<StatusHistoryDto> hist = historyRepo.findByIssueIdOrderByChangedAtAscIdAsc(i.getId()).stream().map(h -> {
            UserEntity actor = userRepo.findById(h.getChangedByUserId()).orElse(null);
            return new StatusHistoryDto(
                h.getId(), h.getPreviousStatus(), h.getNewStatus(),
                actor != null ? actor.getFullName() : "System",
                actor != null && actor.getRole() != null ? actor.getRole().getName() : "SYSTEM",
                h.getPublicRemarks(),
                includeAdminFields ? h.getInternalRemarks() : null,
                h.getChangedAt()
            );
        }).toList();

        List<CommentDto> comments = commentRepo.findByIssueIdOrderByCreatedAtAscIdAsc(i.getId()).stream().map(c -> {
            UserEntity actor = userRepo.findById(c.getAuthorUserId()).orElse(null);
            return new CommentDto(
                c.getId(),
                actor != null ? actor.getFullName() : "Citizen",
                actor != null && actor.getRole() != null ? actor.getRole().getName() : "CITIZEN",
                c.getBody(),
                c.getCreatedAt()
            );
        }).toList();

        List<InternalNoteDto> internalNotes = includeAdminFields
            ? noteRepo.findByIssueIdOrderByCreatedAtDescIdDesc(i.getId()).stream().map(n -> {
                UserEntity actor = userRepo.findById(n.getAuthorUserId()).orElse(null);
                return new InternalNoteDto(n.getId(), actor != null ? actor.getFullName() : "Admin", n.getNote(), n.getCreatedAt());
            }).toList()
            : List.of();

        FeedbackDto fb = feedbackRepo.findByIssueId(i.getId())
            .map(f -> new FeedbackDto(f.getId(), f.getIssueId(), f.isConfirmedResolved(), f.getRating(), f.getFeedbackText(), f.getCreatedAt()))
            .orElse(null);

        boolean canSeeOwner = includeAdminFields;
        return new IssueDetailDto(
            i.getId(), i.getComplaintCode(), i.getTitle(), i.getDescription(),
            i.getCategoryId(),
            cat != null ? cat.getSlug() : "other",
            cat != null ? cat.getName() : "Other",
            cat != null ? cat.getIconKey() : "alert",
            cat != null ? cat.getColorHex() : "#475569",
            i.getPriority(), i.getStatus(), i.getLatitude(), i.getLongitude(),
            includeAdminFields ? i.getAddress() : (i.getNeighborhood() + ", " + i.getCity()),
            i.getNeighborhood(), i.getCity(), i.getLandmark(),
            i.getAssignedDepartmentId(),
            dept != null ? dept.getName() : null,
            i.getPublicUpdateSummary(),
            citizen != null ? citizen.getFullName() : "Verified Citizen",
            canSeeOwner && citizen != null ? citizen.getEmail() : null,
            canSeeOwner && citizen != null ? citizen.getMobileNumber() : null,
            i.getReportedAt(), i.getAssignedAt(), i.getResolvedAt(), i.getClosedAt(), i.getDueAt(), i.getUpdatedAt(),
            photos, resPhotos, hist, comments, internalNotes, fb
        );
    }

    private double computeAvgResolutionHours(List<IssueEntity> issues) {
        List<Long> mins = issues.stream()
            .filter(i -> i.getResolvedAt() != null && i.getReportedAt() != null)
            .map(i -> Math.max(1L, Duration.between(i.getReportedAt(), i.getResolvedAt()).toMinutes()))
            .toList();
        if (mins.isEmpty()) return 0.0;
        double avgMin = mins.stream().mapToLong(Long::longValue).average().orElse(0.0);
        return Math.round((avgMin / 60.0) * 10.0) / 10.0;
    }

    private Map<Long, DepartmentEntity> mapDepartments() {
        Map<Long, DepartmentEntity> m = new HashMap<>();
        deptRepo.findAll().forEach(d -> m.put(d.getId(), d));
        return m;
    }

    private Map<Long, IssueCategoryEntity> mapCategories() {
        Map<Long, IssueCategoryEntity> m = new HashMap<>();
        catRepo.findAllByOrderByIdAsc().forEach(c -> m.put(c.getId(), c));
        return m;
    }

    private String generateUniqueComplaintCode() {
        long nextSeq = issueRepo.count() + 1;
        String candidate = String.format("CC-2026-%04d", nextSeq);
        while (issueRepo.findByComplaintCode(candidate).isPresent()) {
            nextSeq++;
            candidate = String.format("CC-2026-%04d", nextSeq);
        }
        return candidate;
    }

    private String buildDuplicateHash(Long citizenId, Long catId, String title, BigDecimal lat, BigDecimal lon, String idemKey) {
        String keyPart = (idemKey != null && !idemKey.isBlank())
            ? idemKey.trim()
            : title.trim().toLowerCase() + "|" + lat.setScale(3, RoundingMode.HALF_UP) + "|" + lon.setScale(3, RoundingMode.HALF_UP);
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] d = md.digest((citizenId + ":" + catId + ":" + keyPart).getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(d);
        } catch (Exception e) {
            return String.valueOf((citizenId + ":" + keyPart).hashCode());
        }
    }

    private String defaultPublicRemark(String status) {
        return switch (status) {
            case "VERIFIED" -> "Complaint verified by civic moderation team.";
            case "ASSIGNED" -> "Complaint assigned to field engineering department.";
            case "IN_PROGRESS" -> "Municipal field crew dispatched and repair work is in progress.";
            case "RESOLVED" -> "Work completed and issue marked resolved. Please review and share feedback.";
            case "CLOSED" -> "Complaint verified complete and closed.";
            case "REJECTED" -> "Complaint closed as invalid or duplicate by municipal review.";
            case "REOPENED" -> "Complaint reopened for follow-up inspection.";
            default -> "Status updated.";
        };
    }

    private String csvCell(String v) {
        if (v == null) return "";
        return "\"" + v.replace("\"", "\"\"") + "\"";
    }

    private String blankToNull(String s) {
        return (s == null || s.isBlank()) ? null : s.trim();
    }

    private IssueEntity getIssue(Long id) {
        return issueRepo.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Complaint not found."));
    }

    private UserEntity getUser(String email) {
        return userRepo.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found."));
    }
}
