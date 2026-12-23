package com.propertyhub.controller;

import com.propertyhub.dto.PropertyRequest;
import com.propertyhub.dto.PropertyResponse;
import com.propertyhub.dto.PropertySearchCriteria;
import com.propertyhub.entity.PropertyType;
import com.propertyhub.exception.BadRequestException;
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
@RequestMapping("/api/land")
@RequiredArgsConstructor
public class LandController {

    private final PropertyService propertyService;

    // Existing JSON endpoint - kept so existing flow is not broken
    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<PropertyResponse> addLand(
            @Valid @RequestBody PropertyRequest request) {

        validateLandType(request);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(propertyService.addProperty(request));
    }

    // New image upload endpoint
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<PropertyResponse> addLandWithImages(
            @RequestPart("property") @Valid PropertyRequest request,
            @RequestPart("images") List<MultipartFile> images) {

        validateLandType(request);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(propertyService.addPropertyWithImages(request, images));
    }

    private void validateLandType(PropertyRequest request) {
        if (request.getPropertyType() != PropertyType.LAND
                && request.getPropertyType() != PropertyType.PLOT) {

            throw new BadRequestException(
                    "propertyType must be LAND or PLOT for this endpoint"
            );
        }
    }

    @GetMapping
    public ResponseEntity<List<PropertyResponse>> getAllLand() {
        PropertySearchCriteria criteria = new PropertySearchCriteria();

        return ResponseEntity.ok(
                propertyService.searchLand(criteria)
        );
    }

    @GetMapping("/search")
    public ResponseEntity<List<PropertyResponse>> searchLand(
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Double minArea,
            @RequestParam(required = false) Double maxArea,
            @RequestParam(required = false) String sortBy
    ) {
        PropertySearchCriteria criteria = new PropertySearchCriteria();

        criteria.setCity(city);
        criteria.setLocation(location);
        criteria.setMinPrice(minPrice);
        criteria.setMaxPrice(maxPrice);
        criteria.setMinArea(minArea);
        criteria.setMaxArea(maxArea);
        criteria.setSortBy(sortBy);

        return ResponseEntity.ok(
                propertyService.searchLand(criteria)
        );
    }
}