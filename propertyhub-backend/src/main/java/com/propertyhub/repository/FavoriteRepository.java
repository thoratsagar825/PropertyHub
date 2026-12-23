package com.propertyhub.repository;

import com.propertyhub.entity.Favorite;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FavoriteRepository extends JpaRepository<Favorite, Long> {
    List<Favorite> findByBuyerId(Long buyerId);
    Optional<Favorite> findByBuyerIdAndPropertyId(Long buyerId, Long propertyId);
    boolean existsByBuyerIdAndPropertyId(Long buyerId, Long propertyId);
}
