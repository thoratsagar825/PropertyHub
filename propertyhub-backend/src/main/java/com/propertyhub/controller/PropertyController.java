package com.propertyhub.controller;

import com.propertyhub.dto.*;
import com.propertyhub.service.PropertyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/properties")
@RequiredArgsConstructor
public class PropertyController {

    private final PropertyService propertyService;

    // ---- Seller actions ----

    // Existing JSON endpoint - kept so existing flow is not broken
    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<PropertyResponse> addProperty(
            @Valid @RequestBody PropertyRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(propertyService.addProperty(request));
    }

    // New image upload endpoint using the same URL
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<PropertyResponse> addPropertyWithImages(
            @RequestPart("property") @Valid PropertyRequest request,
            @RequestPart("images") List<MultipartFile> images) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(propertyService.addPropertyWithImages(request, images));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PropertyResponse> updateProperty(
            @PathVariable Long id,
            @Valid @RequestBody PropertyRequest request) {

        return ResponseEntity.ok(propertyService.updateProperty(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse> deleteProperty(@PathVariable Long id) {
        propertyService.deleteProperty(id);

        return ResponseEntity.ok(
                ApiResponse.builder()
                        .success(true)
                        .message("Property deleted successfully")
                        .build()
        );
    }

    @PatchMapping("/{id}/availability")
    public ResponseEntity<PropertyResponse> setAvailability(
            @PathVariable Long id,
            @RequestBody PropertyStatusUpdateRequest request) {

        return ResponseEntity.ok(
                propertyService.setAvailability(id, request.getStatus())
        );
    }

    // ---- Public / Buyer actions ----

    @GetMapping
    public ResponseEntity<List<PropertyResponse>> getAllProperties() {
        return ResponseEntity.ok(propertyService.getAllApproved());
    }

    @GetMapping("/{id}")
    public ResponseEntity<PropertyResponse> getPropertyById(@PathVariable Long id) {
        return ResponseEntity.ok(propertyService.getPropertyById(id));
    }

    @GetMapping("/search")
    public ResponseEntity<List<PropertyResponse>> searchProperties(
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) com.propertyhub.entity.PropertyType propertyType,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Double minArea,
            @RequestParam(required = false) Double maxArea,
            @RequestParam(required = false) String sortBy
    ) {
        PropertySearchCriteria criteria = new PropertySearchCriteria();

        criteria.setCity(city);
        criteria.setLocation(location);
        criteria.setPropertyType(propertyType);
        criteria.setMinPrice(minPrice);
        criteria.setMaxPrice(maxPrice);
        criteria.setMinArea(minArea);
        criteria.setMaxArea(maxArea);
        criteria.setSortBy(sortBy);

        return ResponseEntity.ok(
                propertyService.searchProperties(criteria)
        );
    }

    // ---- Seller: my listings ----

    @GetMapping("/my-properties")
    public ResponseEntity<List<PropertyResponse>> getMyProperties() {
        return ResponseEntity.ok(propertyService.getMyProperties());
    }
}