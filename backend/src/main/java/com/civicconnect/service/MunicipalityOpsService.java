package com.civicconnect.service;

import com.civicconnect.dto.CivicDtos.*;
import com.civicconnect.entity.CivicEntities.*;
import com.civicconnect.entity.IdentityEntities.UserEntity;
import com.civicconnect.repository.CivicRepositories.*;
import com.civicconnect.security.GlobalExceptionHandler.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class MunicipalityOpsService {

    private final DepartmentRepository deptRepo;
    private final IssueCategoryRepository catRepo;
    private final IssueRepository issueRepo;
    private final UserRepository userRepo;
    private final AnnouncementRepository announcementRepo;
    private final ContactMessageRepository contactRepo;
    private final NotificationAndAuditService notifAudit;

    public MunicipalityOpsService(
        DepartmentRepository deptRepo,
        IssueCategoryRepository catRepo,
        IssueRepository issueRepo,
        UserRepository userRepo,
        AnnouncementRepository announcementRepo,
        ContactMessageRepository contactRepo,
        NotificationAndAuditService notifAudit
    ) {
        this.deptRepo = deptRepo;
        this.catRepo = catRepo;
        this.issueRepo = issueRepo;
        this.userRepo = userRepo;
        this.announcementRepo = announcementRepo;
        this.contactRepo = contactRepo;
        this.notifAudit = notifAudit;
    }

    public List<DepartmentDto> listDepartments() {
        List<IssueEntity> issues = issueRepo.findAll();
        return deptRepo.findAllByOrderByNameAsc().stream().map(d -> {
            long total = issues.stream().filter(i -> d.getId().equals(i.getAssignedDepartmentId())).count();
            long resolved = issues.stream().filter(i -> d.getId().equals(i.getAssignedDepartmentId())
                && ("RESOLVED".equals(i.getStatus()) || "CLOSED".equals(i.getStatus()))).count();
            return new DepartmentDto(
                d.getId(), d.getCode(), d.getName(), d.getDescription(), d.getContactEmail(),
                d.getSlaHours(), d.isActive(), total, total - resolved, resolved
            );
        }).toList();
    }

    @Transactional
    public DepartmentDto createDepartment(String adminEmail, DepartmentUpsertRequest req) {
        UserEntity admin = getUser(adminEmail);
        String code = req.code().trim().toUpperCase();
        if (deptRepo.findByCodeIgnoreCase(code).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "Department code already exists.");
        }
        DepartmentEntity d = new DepartmentEntity();
        d.setCode(code);
        d.setName(req.name().trim());
        d.setDescription(req.description().trim());
        d.setContactEmail(req.contactEmail().trim().toLowerCase());
        d.setSlaHours(req.slaHours());
        d.setActive(req.active() == null || req.active());
        d = deptRepo.save(d);
        notifAudit.logAdminAction(admin.getId(), "CREATE_DEPARTMENT", "DEPARTMENT", d.getId(), d.getName());
        return new DepartmentDto(d.getId(), d.getCode(), d.getName(), d.getDescription(), d.getContactEmail(), d.getSlaHours(), d.isActive(), 0, 0, 0);
    }

    @Transactional
    public DepartmentDto updateDepartment(String adminEmail, Long id, DepartmentUpsertRequest req) {
        UserEntity admin = getUser(adminEmail);
        DepartmentEntity d = deptRepo.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Department not found."));
        d.setCode(req.code().trim().toUpperCase());
        d.setName(req.name().trim());
        d.setDescription(req.description().trim());
        d.setContactEmail(req.contactEmail().trim().toLowerCase());
        d.setSlaHours(req.slaHours());
        if (req.active() != null) d.setActive(req.active());
        d = deptRepo.save(d);
        notifAudit.logAdminAction(admin.getId(), "UPDATE_DEPARTMENT", "DEPARTMENT", d.getId(), d.getName());
        return listDepartments().stream().filter(dto -> dto.id().equals(id)).findFirst().orElseThrow();
    }

    public List<CategoryDto> listCategories() {
        List<IssueEntity> issues = issueRepo.findAll();
        Map<Long, Long> counts = new HashMap<>();
        issues.forEach(i -> counts.merge(i.getCategoryId(), 1L, Long::sum));
        Map<Long, DepartmentEntity> depts = new HashMap<>();
        deptRepo.findAll().forEach(d -> depts.put(d.getId(), d));
        return catRepo.findAllByOrderByIdAsc().stream().map(c -> new CategoryDto(
            c.getId(), c.getSlug(), c.getName(), c.getDescription(), c.getIconKey(), c.getColorHex(),
            c.getDefaultDepartmentId(),
            c.getDefaultDepartmentId() != null && depts.containsKey(c.getDefaultDepartmentId())
                ? depts.get(c.getDefaultDepartmentId()).getName() : null,
            c.isActive(), counts.getOrDefault(c.getId(), 0L)
        )).toList();
    }

    @Transactional
    public CategoryDto updateCategory(String adminEmail, Long id, CategoryUpdateRequest req) {
        UserEntity admin = getUser(adminEmail);
        IssueCategoryEntity c = catRepo.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Category not found."));
        c.setName(req.name().trim());
        c.setDescription(req.description().trim());
        c.setDefaultDepartmentId(req.defaultDepartmentId());
        if (req.active() != null) c.setActive(req.active());
        catRepo.save(c);
        notifAudit.logAdminAction(admin.getId(), "UPDATE_CATEGORY", "CATEGORY", c.getId(), c.getName());
        return listCategories().stream().filter(dto -> dto.id().equals(id)).findFirst().orElseThrow();
    }

    public List<AnnouncementDto> listAnnouncements(boolean activeOnly) {
        var list = activeOnly ? announcementRepo.findByActiveTrueOrderByCreatedAtDesc()
            : announcementRepo.findAllByOrderByCreatedAtDesc();
        return list.stream().map(a -> new AnnouncementDto(
            a.getId(), a.getTitle(), a.getMessage(), a.getSeverity(), a.isActive(), a.getCreatedAt()
        )).toList();
    }

    @Transactional
    public AnnouncementDto createAnnouncement(String adminEmail, AnnouncementRequest req) {
        UserEntity admin = getUser(adminEmail);
        AnnouncementEntity a = new AnnouncementEntity();
        a.setTitle(req.title().trim());
        a.setMessage(req.message().trim());
        a.setSeverity(req.severity());
        a.setActive(req.active() == null || req.active());
        a.setCreatedByUserId(admin.getId());
        a = announcementRepo.save(a);
        notifAudit.logAdminAction(admin.getId(), "CREATE_ANNOUNCEMENT", "ANNOUNCEMENT", a.getId(), a.getTitle());

        List<UserEntity> citizens = userRepo.findByRole_Name("CITIZEN");
        for (UserEntity c : citizens) {
            if (c.isActive()) {
                notifAudit.notifyUser(c.getId(), "City Advisory: " + a.getTitle(), a.getMessage(), "ANNOUNCEMENT", null);
            }
        }
        return new AnnouncementDto(a.getId(), a.getTitle(), a.getMessage(), a.getSeverity(), a.isActive(), a.getCreatedAt());
    }

    @Transactional
    public ContactMessageDto submitContact(ContactCreateRequest req) {
        long seq = contactRepo.count() + 1;
        ContactMessageEntity m = new ContactMessageEntity();
        m.setReferenceCode(String.format("MSG-2026-%04d", seq));
        m.setName(req.name().trim());
        m.setEmail(req.email().trim().toLowerCase());
        m.setSubject(req.subject().trim());
        m.setMessage(req.message().trim());
        m.setStatus("NEW");
        m = contactRepo.save(m);

        notifAudit.notifyAdmins(
            "New Contact Message: " + m.getReferenceCode(),
            m.getName() + " — " + m.getSubject(),
            "CONTACT_MESSAGE",
            null
        );
        return toContactDto(m);
    }

    public List<ContactMessageDto> listContactMessages() {
        return contactRepo.findAllByOrderByCreatedAtDesc().stream().map(this::toContactDto).toList();
    }

    @Transactional
    public ContactMessageDto updateContactStatus(String adminEmail, Long id, ContactStatusRequest req) {
        UserEntity admin = getUser(adminEmail);
        ContactMessageEntity m = contactRepo.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Contact message not found."));
        m.setStatus(req.status());
        if (req.adminReply() != null) m.setAdminReply(req.adminReply().trim());
        m = contactRepo.save(m);
        notifAudit.logAdminAction(admin.getId(), "CONTACT_" + req.status(), "CONTACT_MESSAGE", m.getId(), m.getReferenceCode());
        return toContactDto(m);
    }

    public List<CitizenSummaryDto> listCitizens() {
        List<IssueEntity> issues = issueRepo.findAll();
        return userRepo.findByRole_NameOrderByCreatedAtDesc("CITIZEN").stream().map(u -> new CitizenSummaryDto(
            u.getId(), u.getFullName(), u.getEmail(), u.getMobileNumber(), u.getCity(), u.getNeighborhood(),
            u.isActive(), issues.stream().filter(i -> u.getId().equals(i.getCitizenId())).count(), u.getCreatedAt()
        )).toList();
    }

    @Transactional
    public CitizenSummaryDto toggleCitizenActive(String adminEmail, Long citizenId) {
        UserEntity admin = getUser(adminEmail);
        UserEntity c = userRepo.findById(citizenId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Citizen not found."));
        c.setActive(!c.isActive());
        userRepo.save(c);
        notifAudit.logAdminAction(admin.getId(), c.isActive() ? "ACTIVATE_CITIZEN" : "DEACTIVATE_CITIZEN", "USER", c.getId(), c.getEmail());
        return listCitizens().stream().filter(dto -> dto.id().equals(citizenId)).findFirst().orElseThrow();
    }

    private ContactMessageDto toContactDto(ContactMessageEntity m) {
        return new ContactMessageDto(m.getId(), m.getReferenceCode(), m.getName(), m.getEmail(), m.getSubject(),
            m.getMessage(), m.getStatus(), m.getAdminReply(), m.getCreatedAt(), m.getUpdatedAt());
    }

    private UserEntity getUser(String email) {
        return userRepo.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found."));
    }
}
