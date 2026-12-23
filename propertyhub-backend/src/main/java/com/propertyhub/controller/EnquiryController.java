package com.propertyhub.controller;

import com.propertyhub.dto.EnquiryRequest;
import com.propertyhub.dto.EnquiryResponse;
import com.propertyhub.dto.EnquiryStatusUpdateRequest;
import com.propertyhub.service.EnquiryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/enquiries")
@RequiredArgsConstructor
public class EnquiryController {

    private final EnquiryService enquiryService;

    // Buyer sends an enquiry to a seller about a property
    @PostMapping
    public ResponseEntity<EnquiryResponse> sendEnquiry(@Valid @RequestBody EnquiryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(enquiryService.sendEnquiry(request));
    }

    // Seller views enquiries received on their properties
    @GetMapping("/seller")
    public ResponseEntity<List<EnquiryResponse>> getSellerEnquiries() {
        return ResponseEntity.ok(enquiryService.getSellerEnquiries());
    }

    // Buyer views enquiries they have sent
    @GetMapping("/buyer")
    public ResponseEntity<List<EnquiryResponse>> getBuyerEnquiries() {
        return ResponseEntity.ok(enquiryService.getBuyerEnquiries());
    }

    // Seller updates the status of an enquiry (NEW / RESPONDED / CLOSED)
    @PatchMapping("/{id}/status")
    public ResponseEntity<EnquiryResponse> updateStatus(@PathVariable Long id, @Valid @RequestBody EnquiryStatusUpdateRequest request) {
        return ResponseEntity.ok(enquiryService.updateStatus(id, request.getStatus()));
    }
}
