package com.civicconnect.controller;

import com.civicconnect.dto.CivicDtos.*;
import com.civicconnect.entity.IdentityEntities.UploadedFileEntity;
import com.civicconnect.entity.IdentityEntities.UserEntity;
import com.civicconnect.repository.CivicRepositories.UserRepository;
import com.civicconnect.security.GlobalExceptionHandler.ApiException;
import com.civicconnect.service.AuthAndProfileService;
import com.civicconnect.service.FileStorageService;
import com.civicconnect.service.IssueWorkflowService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/v1/citizen")
@PreAuthorize("hasRole('CITIZEN')")
public class CitizenIssueController {

    private final AuthAndProfileService authService;
    private final IssueWorkflowService issueService;
    private final FileStorageService fileService;
    private final UserRepository userRepo;

    public CitizenIssueController(
        AuthAndProfileService authService,
        IssueWorkflowService issueService,
        FileStorageService fileService,
        UserRepository userRepo
    ) {
        this.authService = authService;
        this.issueService = issueService;
        this.fileService = fileService;
        this.userRepo = userRepo;
    }

    @GetMapping("/profile")
    public ApiEnvelope<UserDto> profile(Authentication auth) {
        return ApiEnvelope.ok("Profile loaded.", authService.getProfile(auth.getName()));
    }

    @PutMapping("/profile")
    public ApiEnvelope<UserDto> updateProfile(Authentication auth, @Valid @RequestBody ProfileUpdateRequest req) {
        return ApiEnvelope.ok("Profile updated.", authService.updateProfile(auth.getName(), req));
    }

    @PostMapping(value = "/profile/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiEnvelope<UserDto> uploadProfilePhoto(Authentication auth, @RequestPart("file") MultipartFile file) {
        return ApiEnvelope.ok("Profile photo updated.", authService.uploadProfilePhoto(auth.getName(), file));
    }

    @PostMapping(value = "/issues/photos", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiEnvelope<List<PhotoDto>>> uploadIssuePhotos(
        Authentication auth,
        @RequestPart("files") List<MultipartFile> files
    ) {
        if (files == null || files.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please attach at least one image file.");
        }
        if (files.size() > 5) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Maximum 5 photos can be attached per report.");
        }
        UserEntity citizen = userRepo.findByEmailIgnoreCase(auth.getName())
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found."));
        List<PhotoDto> out = new ArrayList<>();
        for (MultipartFile f : files) {
            UploadedFileEntity uf = fileService.storeImage(f, citizen.getId(), "ISSUE_PHOTO");
            out.add(new PhotoDto(uf.getId(), "/api/v1/files/issue/" + uf.getSafeStorageKey(), uf.getOriginalFilename(), null, uf.getCreatedAt()));
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiEnvelope.ok("Photos uploaded.", out));
    }

    @PostMapping("/issues")
    public ResponseEntity<ApiEnvelope<IssueDetailDto>> createIssue(
        Authentication auth,
        @Valid @RequestBody IssueCreateRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiEnvelope.ok("Issue reported and pinned on the city map.", issueService.createIssue(auth.getName(), req)));
    }

    @GetMapping("/issues")
    public ApiEnvelope<List<PublicIssueSummaryDto>> myIssues(Authentication auth) {
        return ApiEnvelope.ok("Your reported issues.", issueService.listCitizenIssues(auth.getName()));
    }

    @GetMapping("/issues/{id}")
    public ApiEnvelope<IssueDetailDto> myIssueDetail(Authentication auth, @PathVariable Long id) {
        return ApiEnvelope.ok("Complaint details loaded.", issueService.getIssueForCitizen(auth.getName(), id));
    }

    @PostMapping("/issues/{id}/comments")
    public ResponseEntity<ApiEnvelope<CommentDto>> addComment(
        Authentication auth,
        @PathVariable Long id,
        @Valid @RequestBody CommentRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiEnvelope.ok("Comment posted.", issueService.addComment(auth.getName(), id, req, false)));
    }

    @PostMapping("/issues/{id}/reopen")
    public ApiEnvelope<IssueDetailDto> reopenIssue(
        Authentication auth,
        @PathVariable Long id,
        @Valid @RequestBody ReopenRequest req
    ) {
        return ApiEnvelope.ok("Complaint reopened.", issueService.reopenByCitizen(auth.getName(), id, req));
    }

    @PostMapping("/issues/{id}/feedback")
    public ResponseEntity<ApiEnvelope<FeedbackDto>> submitFeedback(
        Authentication auth,
        @PathVariable Long id,
        @Valid @RequestBody FeedbackRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiEnvelope.ok("Thank you for rating this resolution.", issueService.submitFeedback(auth.getName(), id, req)));
    }
}
