package com.propertyhub.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "properties")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Property {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(length = 3000)
    private String description;

    @Column(nullable = false)
    private BigDecimal price;

    private String location;

    private String city;

    private String state;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PropertyType propertyType;

    // Area value; unit interpreted via areaUnit for land, sq.ft by default for buildings
    private Double area;

    private Integer bedrooms;

    private Integer bathrooms;

    // ---- Land / Plot specific fields (nullable for non-land property types) ----
    @Enumerated(EnumType.STRING)
    private LandType landType;

    private Double plotSize;

    @Enumerated(EnumType.STRING)
    private AreaUnit areaUnit;

    private String locationDetails;

    // ---- Relationships ----
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "seller_id", nullable = false)
    @JsonIgnore
    private User seller;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private PropertyStatus propertyStatus = PropertyStatus.PENDING;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "property_images", joinColumns = @JoinColumn(name = "property_id"))
    @Column(name = "image_url")
    @Builder.Default
    private List<String> images = new ArrayList<>();

    @Column(updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        if (this.propertyStatus == null) {
            this.propertyStatus = PropertyStatus.PENDING;
        }
    }
}
