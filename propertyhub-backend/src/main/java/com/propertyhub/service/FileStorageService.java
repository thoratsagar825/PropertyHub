package com.propertyhub.service;

import com.propertyhub.exception.BadRequestException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Service
public class FileStorageService {

    private final Path uploadPath;

    public FileStorageService(
            @Value("${app.upload.dir:uploads/property-images}") String uploadDir) {

        this.uploadPath = Paths.get(uploadDir)
                .toAbsolutePath()
                .normalize();

        try {
            Files.createDirectories(this.uploadPath);
        } catch (IOException e) {
            throw new RuntimeException(
                    "Could not create upload directory",
                    e
            );
        }
    }

    public String storeFile(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new BadRequestException(
                    "Image file cannot be empty"
            );
        }

        String contentType = file.getContentType();

        if (contentType == null
                || !contentType.startsWith("image/")) {

            throw new BadRequestException(
                    "Only image files are allowed"
            );
        }

        String originalName = file.getOriginalFilename();

        String extension = "";

        if (originalName != null
                && originalName.contains(".")) {

            extension = originalName.substring(
                    originalName.lastIndexOf(".")
            );
        }

        String fileName =
                UUID.randomUUID() + extension;

        Path targetLocation =
                uploadPath.resolve(fileName)
                        .normalize();

        try {

            Files.copy(
                    file.getInputStream(),
                    targetLocation
            );

        } catch (IOException e) {

            throw new RuntimeException(
                    "Could not store image file",
                    e
            );
        }

        return "/uploads/property-images/" + fileName;
    }
}