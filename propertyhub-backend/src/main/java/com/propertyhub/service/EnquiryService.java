package com.propertyhub.service;

import com.propertyhub.dto.EnquiryRequest;
import com.propertyhub.dto.EnquiryResponse;
import com.propertyhub.entity.Enquiry;
import com.propertyhub.entity.EnquiryStatus;
import com.propertyhub.entity.Property;
import com.propertyhub.entity.User;
import com.propertyhub.exception.BadRequestException;
import com.propertyhub.exception.ResourceNotFoundException;
import com.propertyhub.exception.UnauthorizedException;
import com.propertyhub.repository.EnquiryRepository;
import com.propertyhub.repository.PropertyRepository;
import com.propertyhub.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class EnquiryService {

    private final EnquiryRepository enquiryRepository;
    private final PropertyRepository propertyRepository;
    private final SecurityUtils securityUtils;

    public EnquiryResponse sendEnquiry(EnquiryRequest request) {
        User buyer = securityUtils.getCurrentUser();

        Property property = propertyRepository.findById(request.getPropertyId())
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + request.getPropertyId()));

        User seller = property.getSeller();
        if (!seller.isAllowEnquiries()) {
            throw new BadRequestException("This seller is not accepting enquiries right now");
        }

        Enquiry enquiry = Enquiry.builder()
                .property(property)
                .buyer(buyer)
                .seller(seller)
                .message(request.getMessage())
                .status(EnquiryStatus.NEW)
                .build();

        return toResponse(enquiryRepository.save(enquiry));
    }

    public List<EnquiryResponse> getSellerEnquiries() {
        User seller = securityUtils.getCurrentUser();
        return enquiryRepository.findBySellerId(seller.getId()).stream().map(this::toResponse).toList();
    }

    public List<EnquiryResponse> getBuyerEnquiries() {
        User buyer = securityUtils.getCurrentUser();
        return enquiryRepository.findByBuyerId(buyer.getId()).stream().map(this::toResponse).toList();
    }

    public EnquiryResponse updateStatus(Long enquiryId, EnquiryStatus status) {
        User seller = securityUtils.getCurrentUser();
        Enquiry enquiry = enquiryRepository.findById(enquiryId)
                .orElseThrow(() -> new ResourceNotFoundException("Enquiry not found with id: " + enquiryId));

        if (!enquiry.getSeller().getId().equals(seller.getId())) {
            throw new UnauthorizedException("You are not the recipient of this enquiry");
        }

        enquiry.setStatus(status);
        return toResponse(enquiryRepository.save(enquiry));
    }

    private EnquiryResponse toResponse(Enquiry enquiry) {
        return EnquiryResponse.builder()
                .id(enquiry.getId())
                .propertyId(enquiry.getProperty().getId())
                .propertyTitle(enquiry.getProperty().getTitle())
                .buyerId(enquiry.getBuyer().getId())
                .buyerName(enquiry.getBuyer().getName())
                .buyerPhone(enquiry.getBuyer().getPhoneNumber())
                .sellerId(enquiry.getSeller().getId())
                .sellerName(enquiry.getSeller().getName())
                .message(enquiry.getMessage())
                .status(enquiry.getStatus())
                .createdAt(enquiry.getCreatedAt())
                .build();
    }
}
