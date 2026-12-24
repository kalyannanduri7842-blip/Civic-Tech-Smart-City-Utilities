package com.civicconnect.entity;

import jakarta.persistence.*;
import java.time.Instant;

public class IdentityEntities {

    @Entity
    @Table(name = "roles")
    public static class RoleEntity {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(nullable = false, unique = true, length = 40)
        private String name;

        @Column(nullable = false, length = 255)
        private String description;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
    }

    @Entity
    @Table(name = "uploaded_files")
    public static class UploadedFileEntity {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(name = "owner_user_id")
        private Long ownerUserId;

        @Column(nullable = false, length = 40)
        private String purpose;

        @Column(name = "original_filename", nullable = false, length = 255)
        private String originalFilename;

        @Column(name = "safe_storage_key", nullable = false, unique = true, length = 255)
        private String safeStorageKey;

        @Column(name = "content_type", nullable = false, length = 120)
        private String contentType;

        @Column(name = "size_bytes", nullable = false)
        private Long sizeBytes;

        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getOwnerUserId() { return ownerUserId; }
        public void setOwnerUserId(Long ownerUserId) { this.ownerUserId = ownerUserId; }
        public String getPurpose() { return purpose; }
        public void setPurpose(String purpose) { this.purpose = purpose; }
        public String getOriginalFilename() { return originalFilename; }
        public void setOriginalFilename(String originalFilename) { this.originalFilename = originalFilename; }
        public String getSafeStorageKey() { return safeStorageKey; }
        public void setSafeStorageKey(String safeStorageKey) { this.safeStorageKey = safeStorageKey; }
        public String getContentType() { return contentType; }
        public void setContentType(String contentType) { this.contentType = contentType; }
        public Long getSizeBytes() { return sizeBytes; }
        public void setSizeBytes(Long sizeBytes) { this.sizeBytes = sizeBytes; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity
    @Table(name = "users")
    public static class UserEntity {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @ManyToOne(fetch = FetchType.EAGER)
        @JoinColumn(name = "role_id", nullable = false)
        private RoleEntity role;

        @Column(name = "full_name", nullable = false, length = 120)
        private String fullName;

        @Column(nullable = false, unique = true, length = 160)
        private String email;

        @Column(name = "mobile_number", nullable = false, length = 30)
        private String mobileNumber;

        @Column(name = "password_hash", nullable = false, length = 255)
        private String passwordHash;

        @Column(nullable = false, length = 100)
        private String city;

        @Column(nullable = false, length = 120)
        private String neighborhood;

        @Column(name = "profile_photo_file_id")
        private Long profilePhotoFileId;

        @Column(nullable = false)
        private boolean active = true;

        @Column(name = "email_verified", nullable = false)
        private boolean emailVerified = true;

        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        @Column(name = "updated_at", nullable = false)
        private Instant updatedAt = Instant.now();

        @PreUpdate
        public void preUpdate() { this.updatedAt = Instant.now(); }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public RoleEntity getRole() { return role; }
        public void setRole(RoleEntity role) { this.role = role; }
        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getMobileNumber() { return mobileNumber; }
        public void setMobileNumber(String mobileNumber) { this.mobileNumber = mobileNumber; }
        public String getPasswordHash() { return passwordHash; }
        public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
        public String getCity() { return city; }
        public void setCity(String city) { this.city = city; }
        public String getNeighborhood() { return neighborhood; }
        public void setNeighborhood(String neighborhood) { this.neighborhood = neighborhood; }
        public Long getProfilePhotoFileId() { return profilePhotoFileId; }
        public void setProfilePhotoFileId(Long profilePhotoFileId) { this.profilePhotoFileId = profilePhotoFileId; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
        public boolean isEmailVerified() { return emailVerified; }
        public void setEmailVerified(boolean emailVerified) { this.emailVerified = emailVerified; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
        public Instant getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
    }

    @Entity
    @Table(name = "citizen_profiles")
    public static class CitizenProfileEntity {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(name = "user_id", nullable = false, unique = true)
        private Long userId;

        @Column(name = "preferred_city", nullable = false, length = 100)
        private String preferredCity;

        @Column(name = "preferred_neighborhood", nullable = false, length = 120)
        private String preferredNeighborhood;

        @Column(name = "address_line", length = 255)
        private String addressLine;

        @Column(length = 500)
        private String bio;

        @Column(name = "alerts_enabled", nullable = false)
        private boolean alertsEnabled = true;

        @Column(name = "updated_at", nullable = false)
        private Instant updatedAt = Instant.now();

        @PreUpdate
        public void preUpdate() { this.updatedAt = Instant.now(); }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getPreferredCity() { return preferredCity; }
        public void setPreferredCity(String preferredCity) { this.preferredCity = preferredCity; }
        public String getPreferredNeighborhood() { return preferredNeighborhood; }
        public void setPreferredNeighborhood(String preferredNeighborhood) { this.preferredNeighborhood = preferredNeighborhood; }
        public String getAddressLine() { return addressLine; }
        public void setAddressLine(String addressLine) { this.addressLine = addressLine; }
        public String getBio() { return bio; }
        public void setBio(String bio) { this.bio = bio; }
        public boolean isAlertsEnabled() { return alertsEnabled; }
        public void setAlertsEnabled(boolean alertsEnabled) { this.alertsEnabled = alertsEnabled; }
        public Instant getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
    }

    @Entity
    @Table(name = "password_reset_tokens")
    public static class PasswordResetTokenEntity {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(name = "user_id", nullable = false)
        private Long userId;

        @Column(name = "token_hash", nullable = false, unique = true, length = 128)
        private String tokenHash;

        @Column(name = "expires_at", nullable = false)
        private Instant expiresAt;

        @Column(nullable = false)
        private boolean used = false;

        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getTokenHash() { return tokenHash; }
        public void setTokenHash(String tokenHash) { this.tokenHash = tokenHash; }
        public Instant getExpiresAt() { return expiresAt; }
        public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }
        public boolean isUsed() { return used; }
        public void setUsed(boolean used) { this.used = used; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity
    @Table(name = "refresh_tokens")
    public static class RefreshTokenEntity {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(name = "user_id", nullable = false)
        private Long userId;

        @Column(name = "token_hash", nullable = false, unique = true, length = 128)
        private String tokenHash;

        @Column(name = "expires_at", nullable = false)
        private Instant expiresAt;

        @Column(nullable = false)
        private boolean revoked = false;

        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getTokenHash() { return tokenHash; }
        public void setTokenHash(String tokenHash) { this.tokenHash = tokenHash; }
        public Instant getExpiresAt() { return expiresAt; }
        public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }
        public boolean isRevoked() { return revoked; }
        public void setRevoked(boolean revoked) { this.revoked = revoked; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }
}
