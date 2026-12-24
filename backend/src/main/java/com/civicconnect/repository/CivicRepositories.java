package com.civicconnect.repository;

import com.civicconnect.entity.CivicEntities.*;
import com.civicconnect.entity.IdentityEntities.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface CivicRepositories {

    interface RoleRepository extends JpaRepository<RoleEntity, Long> {
        Optional<RoleEntity> findByName(String name);
    }

    interface UploadedFileRepository extends JpaRepository<UploadedFileEntity, Long> {
        Optional<UploadedFileEntity> findBySafeStorageKey(String safeStorageKey);
    }

    interface UserRepository extends JpaRepository<UserEntity, Long> {
        Optional<UserEntity> findByEmailIgnoreCase(String email);
        boolean existsByEmailIgnoreCase(String email);
        List<UserEntity> findByRole_Name(String roleName);
        List<UserEntity> findByRole_NameOrderByCreatedAtDesc(String roleName);
    }

    interface CitizenProfileRepository extends JpaRepository<CitizenProfileEntity, Long> {
        Optional<CitizenProfileEntity> findByUserId(Long userId);
    }

    interface PasswordResetTokenRepository extends JpaRepository<PasswordResetTokenEntity, Long> {
        Optional<PasswordResetTokenEntity> findByTokenHash(String tokenHash);
    }

    interface RefreshTokenRepository extends JpaRepository<RefreshTokenEntity, Long> {
        Optional<RefreshTokenEntity> findByTokenHash(String tokenHash);
        List<RefreshTokenEntity> findByUserIdAndRevokedFalse(Long userId);
    }

    interface DepartmentRepository extends JpaRepository<DepartmentEntity, Long> {
        Optional<DepartmentEntity> findByCodeIgnoreCase(String code);
        List<DepartmentEntity> findAllByOrderByNameAsc();
    }

    interface IssueCategoryRepository extends JpaRepository<IssueCategoryEntity, Long> {
        Optional<IssueCategoryEntity> findBySlug(String slug);
        List<IssueCategoryEntity> findAllByOrderByIdAsc();
    }

    interface IssueRepository extends JpaRepository<IssueEntity, Long>, JpaSpecificationExecutor<IssueEntity> {
        Optional<IssueEntity> findByComplaintCode(String complaintCode);
        List<IssueEntity> findByCitizenIdOrderByReportedAtDesc(Long citizenId);
        List<IssueEntity> findAllByOrderByReportedAtDesc();
        boolean existsByDuplicateGuardHashAndReportedAtAfter(String duplicateGuardHash, Instant after);
        long countByCitizenIdAndReportedAtAfter(Long citizenId, Instant after);
    }

    interface IssuePhotoRepository extends JpaRepository<IssuePhotoEntity, Long> {
        List<IssuePhotoEntity> findByIssueIdOrderBySortOrderAscIdAsc(Long issueId);
    }

    interface IssueResolutionPhotoRepository extends JpaRepository<IssueResolutionPhotoEntity, Long> {
        List<IssueResolutionPhotoEntity> findByIssueIdOrderByCreatedAtAsc(Long issueId);
    }

    interface IssueStatusHistoryRepository extends JpaRepository<IssueStatusHistoryEntity, Long> {
        List<IssueStatusHistoryEntity> findByIssueIdOrderByChangedAtAscIdAsc(Long issueId);
    }

    interface DepartmentAssignmentRepository extends JpaRepository<DepartmentAssignmentEntity, Long> {
        List<DepartmentAssignmentEntity> findByIssueIdOrderByAssignedAtDesc(Long issueId);
    }

    interface IssueCommentRepository extends JpaRepository<IssueCommentEntity, Long> {
        List<IssueCommentEntity> findByIssueIdOrderByCreatedAtAscIdAsc(Long issueId);
    }

    interface IssueInternalNoteRepository extends JpaRepository<IssueInternalNoteEntity, Long> {
        List<IssueInternalNoteEntity> findByIssueIdOrderByCreatedAtDescIdDesc(Long issueId);
    }

    interface IssueFeedbackRepository extends JpaRepository<IssueFeedbackEntity, Long> {
        Optional<IssueFeedbackEntity> findByIssueId(Long issueId);
        List<IssueFeedbackEntity> findAllByOrderByCreatedAtDesc();
    }

    interface NotificationRepository extends JpaRepository<NotificationEntity, Long> {
        List<NotificationEntity> findByRecipientUserIdOrderByCreatedAtDesc(Long recipientUserId);
        long countByRecipientUserIdAndReadFalse(Long recipientUserId);
    }

    interface AnnouncementRepository extends JpaRepository<AnnouncementEntity, Long> {
        List<AnnouncementEntity> findByActiveTrueOrderByCreatedAtDesc();
        List<AnnouncementEntity> findAllByOrderByCreatedAtDesc();
    }

    interface ContactMessageRepository extends JpaRepository<ContactMessageEntity, Long> {
        List<ContactMessageEntity> findAllByOrderByCreatedAtDesc();
    }

    interface AdminAuditLogRepository extends JpaRepository<AdminAuditLogEntity, Long> {
        List<AdminAuditLogEntity> findTop200ByOrderByCreatedAtDesc();
    }
}
