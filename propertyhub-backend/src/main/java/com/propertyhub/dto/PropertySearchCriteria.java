package com.propertyhub.dto;

import com.propertyhub.entity.PropertyType;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class PropertySearchCriteria {
    private String city;
    private String location;
    private PropertyType propertyType;
    private BigDecimal minPrice;
    private BigDecimal maxPrice;
    private Double minArea;
    private Double maxArea;

    // sortBy: "priceLowToHigh", "priceHighToLow", "newest"
    private String sortBy;
}
