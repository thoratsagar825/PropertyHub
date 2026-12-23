package com.propertyhub.service;

import com.propertyhub.dto.PropertyRequest;
import com.propertyhub.dto.PropertyResponse;
import com.propertyhub.dto.PropertySearchCriteria;
import com.propertyhub.entity.Property;
import com.propertyhub.entity.PropertyStatus;
import com.propertyhub.entity.PropertyType;
import com.propertyhub.entity.User;
import com.propertyhub.exception.BadRequestException;
import com.propertyhub.exception.ResourceNotFoundException;
import com.propertyhub.exception.UnauthorizedException;
import com.propertyhub.repository.PropertyRepository;
import com.propertyhub.repository.PropertySpecification;
import com.propertyhub.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final SecurityUtils securityUtils;
    private final FileStorageService fileStorageService;

    public PropertyResponse addProperty(PropertyRequest request) {
        User seller = securityUtils.getCurrentUser();

        Property property = Property.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .price(request.getPrice())
                .location(request.getLocation())
                .city(request.getCity())
                .state(request.getState())
                .propertyType(request.getPropertyType())
                .area(request.getArea())
                .bedrooms(request.getBedrooms())
                .bathrooms(request.getBathrooms())
                .landType(request.getLandType())
                .plotSize(request.getPlotSize())
                .areaUnit(request.getAreaUnit())
                .locationDetails(request.getLocationDetails())
                .images(request.getImages() != null ? request.getImages() : List.of())
                .seller(seller)
                .propertyStatus(PropertyStatus.PENDING)
                .build();

        return toResponse(propertyRepository.save(property));
    }

    @Transactional
    public PropertyResponse addPropertyWithImages(
            PropertyRequest request,
            List<MultipartFile> images) {

        validateImages(images);

        User seller = securityUtils.getCurrentUser();

        List<String> imagePaths = images.stream()
                .map(fileStorageService::storeFile)
                .toList();

        Property property = Property.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .price(request.getPrice())
                .location(request.getLocation())
                .city(request.getCity())
                .state(request.getState())
                .propertyType(request.getPropertyType())
                .area(request.getArea())
                .bedrooms(request.getBedrooms())
                .bathrooms(request.getBathrooms())
                .landType(request.getLandType())
                .plotSize(request.getPlotSize())
                .areaUnit(request.getAreaUnit())
                .locationDetails(request.getLocationDetails())
                .images(imagePaths)
                .seller(seller)
                .propertyStatus(PropertyStatus.PENDING)
                .build();

        return toResponse(propertyRepository.save(property));
    }

    private void validateImages(List<MultipartFile> images) {

        if (images == null || images.size() < 2) {
            throw new BadRequestException(
                    "Please upload at least 2 images"
            );
        }

        if (images.size() > 5) {
            throw new BadRequestException(
                    "You can upload maximum 5 images"
            );
        }

        for (MultipartFile image : images) {

            if (image == null || image.isEmpty()) {
                throw new BadRequestException(
                        "Uploaded image cannot be empty"
                );
            }

            String contentType = image.getContentType();

            if (contentType == null || !contentType.startsWith("image/")) {
                throw new BadRequestException(
                        "Only image files are allowed"
                );
            }
        }
    }

    public PropertyResponse updateProperty(
            Long propertyId,
            PropertyRequest request) {

        Property property = getOwnedProperty(propertyId);

        property.setTitle(request.getTitle());
        property.setDescription(request.getDescription());
        property.setPrice(request.getPrice());
        property.setLocation(request.getLocation());
        property.setCity(request.getCity());
        property.setState(request.getState());
        property.setPropertyType(request.getPropertyType());
        property.setArea(request.getArea());
        property.setBedrooms(request.getBedrooms());
        property.setBathrooms(request.getBathrooms());
        property.setLandType(request.getLandType());
        property.setPlotSize(request.getPlotSize());
        property.setAreaUnit(request.getAreaUnit());
        property.setLocationDetails(request.getLocationDetails());

        if (request.getImages() != null) {
            property.setImages(request.getImages());
        }

        // Editing sends the listing back for admin re-approval
        property.setPropertyStatus(PropertyStatus.PENDING);

        return toResponse(propertyRepository.save(property));
    }

    public void deleteProperty(Long propertyId) {
        Property property = getOwnedProperty(propertyId);
        propertyRepository.delete(property);
    }

    public PropertyResponse setAvailability(
            Long propertyId,
            PropertyStatus status) {

        Property property = getOwnedProperty(propertyId);

        if (status != PropertyStatus.SOLD
                && status != PropertyStatus.PENDING) {

            throw new UnauthorizedException(
                    "Sellers may only mark a property as SOLD or PENDING"
            );
        }

        property.setPropertyStatus(status);

        return toResponse(propertyRepository.save(property));
    }

    @Transactional
    public List<PropertyResponse> getMyProperties() {

        User seller = securityUtils.getCurrentUser();

        return propertyRepository.findBySellerId(seller.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public PropertyResponse getPropertyById(Long id) {

        Property property = propertyRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Property not found with id: " + id
                        ));

        return toResponse(property);
    }

    @Transactional
    public List<PropertyResponse> searchProperties(
            PropertySearchCriteria criteria) {

        Specification<Property> spec =
                PropertySpecification.withCriteria(criteria, true);

        Sort sort = resolveSort(
                criteria == null ? null : criteria.getSortBy()
        );

        return propertyRepository.findAll(spec, sort)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public List<PropertyResponse> searchLand(
            PropertySearchCriteria criteria) {

        if (criteria == null) {
            criteria = new PropertySearchCriteria();
        }

        Specification<Property> spec =
                PropertySpecification.withCriteria(criteria, true)
                        .and((root, query, cb) -> cb.or(
                                cb.equal(
                                        root.get("propertyType"),
                                        PropertyType.LAND
                                ),
                                cb.equal(
                                        root.get("propertyType"),
                                        PropertyType.PLOT
                                )
                        ));

        Sort sort = resolveSort(criteria.getSortBy());

        return propertyRepository.findAll(spec, sort)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<PropertyResponse> getAllApproved() {
        return searchProperties(
                new PropertySearchCriteria()
        );
    }

    private Sort resolveSort(String sortBy) {

        if (sortBy == null) {
            return Sort.by(
                    Sort.Direction.DESC,
                    "createdAt"
            );
        }

        return switch (sortBy) {

            case "priceLowToHigh" ->
                    Sort.by(
                            Sort.Direction.ASC,
                            "price"
                    );

            case "priceHighToLow" ->
                    Sort.by(
                            Sort.Direction.DESC,
                            "price"
                    );

            case "newest" ->
                    Sort.by(
                            Sort.Direction.DESC,
                            "createdAt"
                    );

            default ->
                    Sort.by(
                            Sort.Direction.DESC,
                            "createdAt"
                    );
        };
    }

    private Property getOwnedProperty(Long propertyId) {

        User seller = securityUtils.getCurrentUser();

        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Property not found with id: " + propertyId
                        ));

        if (!property.getSeller().getId().equals(seller.getId())) {
            throw new UnauthorizedException(
                    "You do not own this property"
            );
        }

        return property;
    }

    public PropertyResponse toResponse(Property property) {

        User seller = property.getSeller();

        return PropertyResponse.builder()
                .id(property.getId())
                .title(property.getTitle())
                .description(property.getDescription())
                .price(property.getPrice())
                .location(property.getLocation())
                .city(property.getCity())
                .state(property.getState())
                .propertyType(property.getPropertyType())
                .area(property.getArea())
                .bedrooms(property.getBedrooms())
                .bathrooms(property.getBathrooms())
                .landType(property.getLandType())
                .plotSize(property.getPlotSize())
                .areaUnit(property.getAreaUnit())
                .locationDetails(property.getLocationDetails())
                .propertyStatus(property.getPropertyStatus())
                .images(property.getImages())
                .createdAt(property.getCreatedAt())
                .sellerId(seller.getId())
                .sellerName(seller.getName())
                .sellerPhone(
                        seller.isShowPhonePublicly()
                                ? seller.getPhoneNumber()
                                : null
                )
                .sellerWhatsapp(
                        seller.isAllowWhatsappContact()
                                ? seller.getWhatsappNumber()
                                : null
                )
                .enquiryAllowed(
                        seller.isAllowEnquiries()
                )
                .build();
    }
}