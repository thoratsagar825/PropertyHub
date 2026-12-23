package com.propertyhub.controller;

import com.propertyhub.dto.ContactPrivacyRequest;
import com.propertyhub.dto.UpdateProfileRequest;
import com.propertyhub.dto.UserResponse;
import com.propertyhub.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<UserResponse> getMyProfile() {
        return ResponseEntity.ok(userService.getMyProfile());
    }

    @PutMapping("/me")
    public ResponseEntity<UserResponse> updateProfile(@RequestBody UpdateProfileRequest request) {
        return ResponseEntity.ok(userService.updateProfile(request));
    }

    // Seller contact privacy settings
    @PutMapping("/me/contact-privacy")
    public ResponseEntity<UserResponse> updateContactPrivacy(@RequestBody ContactPrivacyRequest request) {
        return ResponseEntity.ok(userService.updateContactPrivacy(request));
    }
}
