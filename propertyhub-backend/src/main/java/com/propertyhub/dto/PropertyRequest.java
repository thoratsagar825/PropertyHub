package com.propertyhub.dto;

import com.propertyhub.entity.AreaUnit;
import com.propertyhub.entity.LandType;
import com.propertyhub.entity.PropertyType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class PropertyRequest {

    @NotBlank(message = "Title is required")
    private String title;

    private String description;

    @NotNull(message = "Price is required")
    @Positive(message = "Price must be positive")
    private BigDecimal price;

    private String location;
    private String city;
    private String state;

    @NotNull(message = "Property type is required")
    private PropertyType propertyType;

    private Double area;
    private Integer bedrooms;
    private Integer bathrooms;

    // Land / Plot specific
    private LandType landType;
    private Double plotSize;
    private AreaUnit areaUnit;
    private String locationDetails;

    private List<String> images;
}
