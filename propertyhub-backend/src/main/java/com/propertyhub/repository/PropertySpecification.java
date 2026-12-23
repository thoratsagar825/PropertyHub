package com.propertyhub.repository;

import com.propertyhub.dto.PropertySearchCriteria;
import com.propertyhub.entity.Property;
import com.propertyhub.entity.PropertyStatus;
import org.springframework.data.jpa.domain.Specification;

public class PropertySpecification {

    private PropertySpecification() {
    }

    public static Specification<Property> withCriteria(PropertySearchCriteria criteria, boolean onlyApproved) {
        return (root, query, cb) -> {
            var predicates = cb.conjunction();

            if (onlyApproved) {
                predicates = cb.and(predicates, cb.equal(root.get("propertyStatus"), PropertyStatus.APPROVED));
            }

            if (criteria == null) {
                return predicates;
            }

            if (criteria.getCity() != null && !criteria.getCity().isBlank()) {
                predicates = cb.and(predicates, cb.like(cb.lower(root.get("city")), "%" + criteria.getCity().toLowerCase() + "%"));
            }
            if (criteria.getLocation() != null && !criteria.getLocation().isBlank()) {
                predicates = cb.and(predicates, cb.like(cb.lower(root.get("location")), "%" + criteria.getLocation().toLowerCase() + "%"));
            }
            if (criteria.getPropertyType() != null) {
                predicates = cb.and(predicates, cb.equal(root.get("propertyType"), criteria.getPropertyType()));
            }
            if (criteria.getMinPrice() != null) {
                predicates = cb.and(predicates, cb.greaterThanOrEqualTo(root.get("price"), criteria.getMinPrice()));
            }
            if (criteria.getMaxPrice() != null) {
                predicates = cb.and(predicates, cb.lessThanOrEqualTo(root.get("price"), criteria.getMaxPrice()));
            }
            if (criteria.getMinArea() != null) {
                predicates = cb.and(predicates, cb.greaterThanOrEqualTo(root.get("area"), criteria.getMinArea()));
            }
            if (criteria.getMaxArea() != null) {
                predicates = cb.and(predicates, cb.lessThanOrEqualTo(root.get("area"), criteria.getMaxArea()));
            }

            return predicates;
        };
    }
}
