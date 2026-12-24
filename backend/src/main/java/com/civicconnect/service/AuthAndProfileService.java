package com.civicconnect.service;

import com.civicconnect.dto.CivicDtos.*;
import com.civicconnect.entity.IdentityEntities.*;
import com.civicconnect.repository.CivicRepositories.*;
import com.civicconnect.security.GlobalExceptionHandler.ApiException;
import com.civicconnect.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

@Service
public class AuthAndProfileService {

    private final UserRepository userRepo;
    private final RoleRepository roleRepo;
    private final CitizenProfileRepository profileRepo;
    private final RefreshTokenRepository refreshRepo;
    private final PasswordResetTokenRepository resetRepo;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;
    private final FileStorageService fileStorage;

    public AuthAndProfileService(
        UserRepository userRepo,
        RoleRepository roleRepo,
        CitizenProfileRepository profileRepo,
        RefreshTokenRepository refreshRepo,
        PasswordResetTokenRepository resetRepo,
        PasswordEncoder encoder,
        JwtService jwtService,
        FileStorageService fileStorage
    ) {
        this.userRepo = userRepo;
        this.roleRepo = roleRepo;
        this.profileRepo = profileRepo;
        this.refreshRepo = refreshRepo;
        this.resetRepo = resetRepo;
        this.encoder = encoder;
        this.jwtService = jwtService;
        this.fileStorage = fileStorage;
    }

    @Transactional
    public AuthResponse registerCitizen(RegisterRequest req, MultipartFile photo) {
        if (!req.password().equals(req.confirmPassword())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Password and Confirm Password do not match.");
        }
        String normEmail = req.email().trim().toLowerCase();
        if (userRepo.existsByEmailIgnoreCase(normEmail)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }
        RoleEntity citizenRole = roleRepo.findByName("CITIZEN")
            .orElseThrow(() -> new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "CITIZEN role missing."));

        UserEntity user = new UserEntity();
        user.setRole(citizenRole);
        user.setFullName(req.fullName().trim());
        user.setEmail(normEmail);
        user.setMobileNumber(req.mobileNumber().trim());
        user.setPasswordHash(encoder.encode(req.password()));
        user.setCity(req.city().trim());
        user.setNeighborhood(req.neighborhood().trim());
        user.setActive(true);
        user.setEmailVerified(true);
        user = userRepo.save(user);

        if (photo != null && !photo.isEmpty()) {
            UploadedFileEntity uf = fileStorage.storeImage(photo, user.getId(), "PROFILE_PHOTO");
            user.setProfilePhotoFileId(uf.getId());
            user = userRepo.save(user);
        }

        CitizenProfileEntity cp = new CitizenProfileEntity();
        cp.setUserId(user.getId());
        cp.setPreferredCity(user.getCity());
        cp.setPreferredNeighborhood(user.getNeighborhood());
        cp.setAlertsEnabled(true);
        profileRepo.save(cp);

        return issueTokens(user);
    }

    @Transactional
    public AuthResponse login(LoginRequest req) {
        UserEntity user = authenticate(req);
        if (!"CITIZEN".equals(user.getRole().getName())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Please sign in through the dedicated Admin Login Portal.");
        }
        return issueTokens(user);
    }

    @Transactional
    public AuthResponse adminLogin(LoginRequest req) {
        UserEntity user = authenticate(req);
        if (!"ADMIN".equals(user.getRole().getName())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access denied: Administrator privileges are required for the Admin portal.");
        }
        return issueTokens(user);
    }

    private UserEntity authenticate(LoginRequest req) {
        String email = req.email().trim().toLowerCase();
        UserEntity user = userRepo.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));
        if (!user.isActive()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "This account has been deactivated.");
        }
        if (!encoder.matches(req.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }
        return user;
    }

    @Transactional
    public AuthResponse refresh(RefreshRequest req) {
        String hash = jwtService.sha256Hex(req.refreshToken());
        RefreshTokenEntity existing = refreshRepo.findByTokenHash(hash)
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid refresh token."));
        if (existing.isRevoked() || existing.getExpiresAt().isBefore(Instant.now())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Refresh token expired or revoked.");
        }
        existing.setRevoked(true);
        refreshRepo.save(existing);

        UserEntity user = userRepo.findById(existing.getUserId())
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Account not found."));
        return issueTokens(user);
    }

    @Transactional
    public void logout(String email) {
        userRepo.findByEmailIgnoreCase(email).ifPresent(user -> {
            var activeTokens = refreshRepo.findByUserIdAndRevokedFalse(user.getId());
            activeTokens.forEach(t -> t.setRevoked(true));
            refreshRepo.saveAll(activeTokens);
        });
    }

    @Transactional
    public String requestPasswordReset(ForgotPasswordRequest req) {
        var optUser = userRepo.findByEmailIgnoreCase(req.email().trim().toLowerCase());
        if (optUser.isEmpty()) {
            return "If an account exists for this email, a reset token has been generated.";
        }
        String rawToken = UUID.randomUUID().toString();
        PasswordResetTokenEntity prt = new PasswordResetTokenEntity();
        prt.setUserId(optUser.get().getId());
        prt.setTokenHash(jwtService.sha256Hex(rawToken));
        prt.setExpiresAt(Instant.now().plus(30, ChronoUnit.MINUTES));
        prt.setUsed(false);
        resetRepo.save(prt);
        return rawToken;
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest req) {
        if (!req.newPassword().equals(req.confirmPassword())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Passwords do not match.");
        }
        String hash = jwtService.sha256Hex(req.token().trim());
        PasswordResetTokenEntity prt = resetRepo.findByTokenHash(hash)
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid or unknown reset token."));
        if (prt.isUsed() || prt.getExpiresAt().isBefore(Instant.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Reset token has expired or already been used.");
        }
        UserEntity user = userRepo.findById(prt.getUserId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));
        user.setPasswordHash(encoder.encode(req.newPassword()));
        userRepo.save(user);
        prt.setUsed(true);
        resetRepo.save(prt);
    }

    public UserDto getProfile(String email) {
        UserEntity user = userRepo.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));
        return toUserDto(user);
    }

    @Transactional
    public UserDto updateProfile(String email, ProfileUpdateRequest req) {
        UserEntity user = userRepo.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));
        user.setFullName(req.fullName().trim());
        user.setMobileNumber(req.mobileNumber().trim());
        user.setCity(req.city().trim());
        user.setNeighborhood(req.neighborhood().trim());
        final UserEntity savedUser = userRepo.save(user);

        CitizenProfileEntity cp = profileRepo.findByUserId(savedUser.getId()).orElseGet(() -> {
            CitizenProfileEntity created = new CitizenProfileEntity();
            created.setUserId(savedUser.getId());
            return created;
        });
        cp.setPreferredCity(req.city().trim());
        cp.setPreferredNeighborhood(req.neighborhood().trim());
        cp.setAddressLine(req.addressLine());
        cp.setBio(req.bio());
        if (req.alertsEnabled() != null) {
            cp.setAlertsEnabled(req.alertsEnabled());
        }
        profileRepo.save(cp);
        return toUserDto(savedUser);
    }

    @Transactional
    public UserDto uploadProfilePhoto(String email, MultipartFile file) {
        UserEntity user = userRepo.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));
        UploadedFileEntity uf = fileStorage.storeImage(file, user.getId(), "PROFILE_PHOTO");
        user.setProfilePhotoFileId(uf.getId());
        return toUserDto(userRepo.save(user));
    }

    public UserDto toUserDto(UserEntity user) {
        CitizenProfileEntity cp = profileRepo.findByUserId(user.getId()).orElse(null);
        String photoUrl = user.getProfilePhotoFileId() != null
            ? "/api/v1/files/" + user.getProfilePhotoFileId()
            : null;
        return new UserDto(
            user.getId(),
            user.getFullName(),
            user.getEmail(),
            user.getMobileNumber(),
            user.getRole().getName(),
            user.getCity(),
            user.getNeighborhood(),
            photoUrl,
            user.isActive(),
            cp != null ? cp.getAddressLine() : null,
            cp != null ? cp.getBio() : null,
            cp == null || cp.isAlertsEnabled(),
            user.getCreatedAt()
        );
    }

    private AuthResponse issueTokens(UserEntity user) {
        String access = jwtService.generateAccessToken(user.getId(), user.getEmail(), user.getRole().getName());
        String rawRefresh = UUID.randomUUID() + "-" + UUID.randomUUID();
        RefreshTokenEntity rt = new RefreshTokenEntity();
        rt.setUserId(user.getId());
        rt.setTokenHash(jwtService.sha256Hex(rawRefresh));
        rt.setExpiresAt(Instant.now().plusMillis(jwtService.getRefreshTtlMs()));
        refreshRepo.save(rt);
        return new AuthResponse(access, rawRefresh, toUserDto(user));
    }
}
