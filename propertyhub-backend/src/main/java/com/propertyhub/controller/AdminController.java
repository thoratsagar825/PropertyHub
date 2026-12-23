package com.propertyhub.controller;

import com.propertyhub.dto.ApiResponse;
import com.propertyhub.dto.PropertyResponse;
import com.propertyhub.dto.UserResponse;
import com.propertyhub.service.AdminService;
import com.propertyhub.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final UserService userService;

    @GetMapping("/users")
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<ApiResponse> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.ok(ApiResponse.builder().success(true).message("User deleted successfully").build());
    }

    @GetMapping("/properties")
    public ResponseEntity<List<PropertyResponse>> getAllProperties() {
        return ResponseEntity.ok(adminService.getAllProperties());
    }

    @GetMapping("/land")
    public ResponseEntity<List<PropertyResponse>> getAllLandListings() {
        return ResponseEntity.ok(adminService.getAllLandListings());
    }

    @PatchMapping("/properties/{id}/approve")
    public ResponseEntity<PropertyResponse> approveProperty(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.approveProperty(id));
    }

    @PatchMapping("/properties/{id}/reject")
    public ResponseEntity<PropertyResponse> rejectProperty(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.rejectProperty(id));
    }

    @DeleteMapping("/properties/{id}")
    public ResponseEntity<ApiResponse> deleteProperty(@PathVariable Long id) {
        adminService.deleteProperty(id);
        return ResponseEntity.ok(ApiResponse.builder().success(true).message("Property deleted successfully").build());
    }

    @GetMapping("/reports")
    public ResponseEntity<Map<String, Object>> getReports() {
        return ResponseEntity.ok(adminService.getReports());
    }
}
