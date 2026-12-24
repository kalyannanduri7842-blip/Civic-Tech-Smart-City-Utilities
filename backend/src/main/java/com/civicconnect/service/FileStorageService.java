package com.civicconnect.service;

import com.civicconnect.entity.IdentityEntities.UploadedFileEntity;
import com.civicconnect.repository.CivicRepositories.UploadedFileRepository;
import com.civicconnect.security.GlobalExceptionHandler.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;
import java.util.UUID;

@Service
public class FileStorageService {

    private static final Map<String, String> ALLOWED_CONTENT_TYPES = Map.of(
        "image/jpeg", ".jpg",
        "image/jpg", ".jpg",
        "image/png", ".png",
        "image/webp", ".webp"
    );

    private final Path storageRoot;
    private final long maxBytes;
    private final UploadedFileRepository fileRepo;

    public FileStorageService(
        @Value("${civicconnect.storage-root:./storage}") String root,
        @Value("${civicconnect.upload-max-bytes:5242880}") long maxBytes,
        UploadedFileRepository fileRepo
    ) {
        this.storageRoot = Paths.get(root).toAbsolutePath().normalize();
        this.maxBytes = maxBytes;
        this.fileRepo = fileRepo;
    }

    public UploadedFileEntity storeImage(MultipartFile file, Long ownerUserId, String purpose) {
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Image file cannot be empty.");
        }
        if (file.getSize() > maxBytes) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Image exceeds 5 MB limit.");
        }
        String ct = file.getContentType() != null ? file.getContentType().toLowerCase() : "";
        String ext = ALLOWED_CONTENT_TYPES.get(ct);
        if (ext == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only JPG, JPEG, PNG, and WebP images are supported.");
        }

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Could not read uploaded image.");
        }
        if (!hasValidImageSignature(bytes, ext)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "File content does not match a valid JPG, PNG, or WebP image.");
        }

        String folder = switch (purpose) {
            case "PROFILE_PHOTO" -> "profiles";
            case "RESOLUTION_PHOTO" -> "resolutions";
            default -> "issues";
        };
        String safeKey = folder + "/" + UUID.randomUUID() + ext;
        Path target = storageRoot.resolve(safeKey).normalize();
        if (!target.startsWith(storageRoot)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid storage path.");
        }
        try {
            Files.createDirectories(target.getParent());
            Files.write(target, bytes);
        } catch (IOException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to save image on server.");
        }

        UploadedFileEntity entity = new UploadedFileEntity();
        entity.setOwnerUserId(ownerUserId);
        entity.setPurpose(purpose);
        entity.setOriginalFilename(sanitizeFilename(file.getOriginalFilename(), ext));
        entity.setSafeStorageKey(safeKey);
        entity.setContentType("image/jpg".equals(ct) ? "image/jpeg" : ct);
        entity.setSizeBytes((long) bytes.length);
        return fileRepo.save(entity);
    }

    public LoadedFile loadById(Long fileId) {
        UploadedFileEntity meta = fileRepo.findById(fileId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "File record not found."));
        return loadFromMeta(meta);
    }

    public LoadedFile loadByStorageKey(String key) {
        UploadedFileEntity meta = fileRepo.findBySafeStorageKey(key)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "File not found."));
        return loadFromMeta(meta);
    }

    private LoadedFile loadFromMeta(UploadedFileEntity meta) {
        Path p = storageRoot.resolve(meta.getSafeStorageKey()).normalize();
        if (!p.startsWith(storageRoot) || !Files.exists(p)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Stored file missing on disk.");
        }
        try {
            Resource res = new UrlResource(p.toUri());
            return new LoadedFile(meta, res);
        } catch (Exception e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Cannot read stored file.");
        }
    }

    private boolean hasValidImageSignature(byte[] b, String ext) {
        if (b.length < 12) return false;
        if (".jpg".equals(ext)) {
            return (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF;
        }
        if (".png".equals(ext)) {
            return (b[0] & 0xFF) == 0x89 && b[1] == 0x50 && b[2] == 0x4E && b[3] == 0x47;
        }
        if (".webp".equals(ext)) {
            return b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F'
                && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P';
        }
        return false;
    }

    private String sanitizeFilename(String original, String fallbackExt) {
        if (original == null || original.isBlank()) return "upload" + fallbackExt;
        String clean = original.replaceAll("[^A-Za-z0-9._-]", "_");
        return clean.length() > 120 ? clean.substring(clean.length() - 120) : clean;
    }

    public record LoadedFile(UploadedFileEntity meta, Resource resource) {}
}
