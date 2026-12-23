package com.propertyhub.dto;

import com.propertyhub.entity.EnquiryStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EnquiryResponse {
    private Long id;
    private Long propertyId;
    private String propertyTitle;
    private Long buyerId;
    private String buyerName;
    private String buyerPhone;
    private Long sellerId;
    private String sellerName;
    private String message;
    private EnquiryStatus status;
    private LocalDateTime createdAt;
}
