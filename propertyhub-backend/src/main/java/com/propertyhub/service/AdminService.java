package com.propertyhub.service;

import com.propertyhub.dto.PropertyResponse;
import com.propertyhub.entity.Property;
import com.propertyhub.entity.PropertyStatus;
import com.propertyhub.exception.ResourceNotFoundException;
import com.propertyhub.repository.PropertyRepository;
import com.propertyhub.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;
    private final PropertyService propertyService;

    public List<PropertyResponse> getAllProperties() {
        return propertyRepository.findAll().stream().map(propertyService::toResponse).toList();
    }

    public List<PropertyResponse> getAllLandListings() {
        return propertyRepository.findAll().stream()
                .filter(p -> p.getPropertyType().name().equals("LAND") || p.getPropertyType().name().equals("PLOT"))
                .map(propertyService::toResponse)
                .toList();
    }

    public PropertyResponse approveProperty(Long propertyId) {
        return updateStatus(propertyId, PropertyStatus.APPROVED);
    }

    public PropertyResponse rejectProperty(Long propertyId) {
        return updateStatus(propertyId, PropertyStatus.REJECTED);
    }

    public void deleteProperty(Long propertyId) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + propertyId));
        propertyRepository.delete(property);
    }

    private PropertyResponse updateStatus(Long propertyId, PropertyStatus status) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + propertyId));
        property.setPropertyStatus(status);
        return propertyService.toResponse(propertyRepository.save(property));
    }

    public Map<String, Object> getReports() {
        Map<String, Object> report = new HashMap<>();
        List<Property> all = propertyRepository.findAll();

        report.put("totalUsers", userRepository.count());
        report.put("totalProperties", all.size());
        report.put("pendingProperties", all.stream().filter(p -> p.getPropertyStatus() == PropertyStatus.PENDING).count());
        report.put("approvedProperties", all.stream().filter(p -> p.getPropertyStatus() == PropertyStatus.APPROVED).count());
        report.put("rejectedProperties", all.stream().filter(p -> p.getPropertyStatus() == PropertyStatus.REJECTED).count());
        report.put("soldProperties", all.stream().filter(p -> p.getPropertyStatus() == PropertyStatus.SOLD).count());

        return report;
    }
}
