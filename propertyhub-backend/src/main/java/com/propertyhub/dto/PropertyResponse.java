package com.propertyhub.dto;

import com.propertyhub.entity.AreaUnit;
import com.propertyhub.entity.LandType;
import com.propertyhub.entity.PropertyStatus;
import com.propertyhub.entity.PropertyType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PropertyResponse {
    private Long id;
    private String title;
    private String description;
    private BigDecimal price;
    private String location;
    private String city;
    private String state;
    private PropertyType propertyType;
    private Double area;
    private Integer bedrooms;
    private Integer bathrooms;

    private LandType landType;
    private Double plotSize;
    private AreaUnit areaUnit;
    private String locationDetails;

    private PropertyStatus propertyStatus;
    private List<String> images;
    private LocalDateTime createdAt;

    // Seller info - respects contact privacy settings
    private Long sellerId;
    private String sellerName;
    private String sellerPhone;       // null if seller disabled showPhonePublicly
    private String sellerWhatsapp;    // null if seller disabled allowWhatsappContact
    private boolean enquiryAllowed;
}
