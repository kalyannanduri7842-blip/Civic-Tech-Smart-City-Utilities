package com.civicconnect.service;

import com.civicconnect.dto.CivicDtos.*;
import com.civicconnect.entity.CivicEntities.*;
import com.civicconnect.entity.IdentityEntities.UserEntity;
import com.civicconnect.repository.CivicRepositories.*;
import com.civicconnect.security.GlobalExceptionHandler.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class NotificationAndAuditService {

    private final NotificationRepository notifRepo;
    private final UserRepository userRepo;
    private final IssueRepository issueRepo;
    private final AdminAuditLogRepository auditRepo;
    private final Map<Long, List<SseEmitter>> emitters = new ConcurrentHashMap<>();

    public NotificationAndAuditService(
        NotificationRepository notifRepo,
        UserRepository userRepo,
        IssueRepository issueRepo,
        AdminAuditLogRepository auditRepo
    ) {
        this.notifRepo = notifRepo;
        this.userRepo = userRepo;
        this.issueRepo = issueRepo;
        this.auditRepo = auditRepo;
    }

    public SseEmitter subscribe(String email) {
        UserEntity user = userRepo.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found."));
        SseEmitter emitter = new SseEmitter(0L);
        emitters.computeIfAbsent(user.getId(), k -> new CopyOnWriteArrayList<>()).add(emitter);
        emitter.onCompletion(() -> removeEmitter(user.getId(), emitter));
        emitter.onTimeout(() -> removeEmitter(user.getId(), emitter));
        emitter.onError((e) -> removeEmitter(user.getId(), emitter));
        try {
            emitter.send(SseEmitter.event().name("connected").data("ok"));
        } catch (Exception ignored) {
            removeEmitter(user.getId(), emitter);
        }
        return emitter;
    }

    private void removeEmitter(Long userId, SseEmitter emitter) {
        var list = emitters.get(userId);
        if (list != null) list.remove(emitter);
    }

    @Transactional
    public void notifyUser(Long recipientId, String title, String message, String type, Long relatedIssueId) {
        NotificationEntity n = new NotificationEntity();
        n.setRecipientUserId(recipientId);
        n.setTitle(title);
        n.setMessage(message);
        n.setType(type);
        n.setRelatedIssueId(relatedIssueId);
        n.setRead(false);
        NotificationEntity saved = notifRepo.save(n);
        pushSse(recipientId, toDto(saved));
    }

    @Transactional
    public void notifyAdmins(String title, String message, String type, Long relatedIssueId) {
        List<UserEntity> admins = userRepo.findByRole_Name("ADMIN");
        for (UserEntity admin : admins) {
            if (admin.isActive()) {
                notifyUser(admin.getId(), title, message, type, relatedIssueId);
            }
        }
    }

    private void pushSse(Long userId, NotificationDto dto) {
        var list = emitters.get(userId);
        if (list == null) return;
        for (SseEmitter em : list) {
            try {
                em.send(SseEmitter.event().name("notification").data(dto));
            } catch (Exception e) {
                removeEmitter(userId, em);
            }
        }
    }

    public List<NotificationDto> listForUser(String email) {
        UserEntity user = getUser(email);
        return notifRepo.findByRecipientUserIdOrderByCreatedAtDesc(user.getId())
            .stream().map(this::toDto).toList();
    }

    public long unreadCount(String email) {
        UserEntity user = getUser(email);
        return notifRepo.countByRecipientUserIdAndReadFalse(user.getId());
    }

    @Transactional
    public NotificationDto markRead(String email, Long notificationId) {
        UserEntity user = getUser(email);
        NotificationEntity n = notifRepo.findById(notificationId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Notification not found."));
        if (!n.getRecipientUserId().equals(user.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Cannot modify another user's notification.");
        }
        n.setRead(true);
        return toDto(notifRepo.save(n));
    }

    @Transactional
    public void markAllRead(String email) {
        UserEntity user = getUser(email);
        List<NotificationEntity> all = notifRepo.findByRecipientUserIdOrderByCreatedAtDesc(user.getId());
        for (NotificationEntity n : all) {
            if (!n.isRead()) {
                n.setRead(true);
            }
        }
        notifRepo.saveAll(all);
    }

    @Transactional
    public void logAdminAction(Long actorId, String action, String entityType, Long entityId, String details) {
        AdminAuditLogEntity log = new AdminAuditLogEntity();
        log.setActorUserId(actorId);
        log.setAction(action);
        log.setEntityType(entityType);
        log.setEntityId(entityId);
        log.setDetails(details);
        auditRepo.save(log);
    }

    public List<AuditLogDto> listAuditLogs() {
        return auditRepo.findTop200ByOrderByCreatedAtDesc().stream().map(a -> {
            String actorName = a.getActorUserId() == null ? "System"
                : userRepo.findById(a.getActorUserId()).map(UserEntity::getFullName).orElse("Admin");
            return new AuditLogDto(a.getId(), actorName, a.getAction(), a.getEntityType(), a.getEntityId(), a.getDetails(), a.getCreatedAt());
        }).toList();
    }

    private NotificationDto toDto(NotificationEntity n) {
        String code = null;
        if (n.getRelatedIssueId() != null) {
            code = issueRepo.findById(n.getRelatedIssueId()).map(IssueEntity::getComplaintCode).orElse(null);
        }
        return new NotificationDto(n.getId(), n.getTitle(), n.getMessage(), n.getType(),
            n.getRelatedIssueId(), code, n.isRead(), n.getCreatedAt());
    }

    private UserEntity getUser(String email) {
        return userRepo.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found."));
    }
}
