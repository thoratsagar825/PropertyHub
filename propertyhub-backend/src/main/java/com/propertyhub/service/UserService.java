package com.propertyhub.service;

import com.propertyhub.dto.ContactPrivacyRequest;
import com.propertyhub.dto.UpdateProfileRequest;
import com.propertyhub.dto.UserResponse;
import com.propertyhub.entity.User;
import com.propertyhub.exception.ResourceNotFoundException;
import com.propertyhub.repository.UserRepository;
import com.propertyhub.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final SecurityUtils securityUtils;

    public UserResponse getMyProfile() {
        return toResponse(securityUtils.getCurrentUser());
    }

    public UserResponse updateProfile(UpdateProfileRequest request) {
        User user = securityUtils.getCurrentUser();
        if (request.getName() != null && !request.getName().isBlank()) {
            user.setName(request.getName());
        }
        if (request.getPhoneNumber() != null) {
            user.setPhoneNumber(request.getPhoneNumber());
        }
        if (request.getWhatsappNumber() != null) {
            user.setWhatsappNumber(request.getWhatsappNumber());
        }
        return toResponse(userRepository.save(user));
    }

    public UserResponse updateContactPrivacy(ContactPrivacyRequest request) {
        User user = securityUtils.getCurrentUser();
        user.setShowPhonePublicly(request.isShowPhonePublicly());
        user.setAllowWhatsappContact(request.isAllowWhatsappContact());
        user.setAllowEnquiries(request.isAllowEnquiries());
        return toResponse(userRepository.save(user));
    }

    // ---- Admin operations ----

    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream().map(this::toResponse).toList();
    }

    public void deleteUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
        userRepository.delete(user);
    }

    private UserResponse toResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .whatsappNumber(user.getWhatsappNumber())
                .role(user.getRole())
                .showPhonePublicly(user.isShowPhonePublicly())
                .allowWhatsappContact(user.isAllowWhatsappContact())
                .allowEnquiries(user.isAllowEnquiries())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
