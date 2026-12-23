package com.propertyhub.service;

import com.propertyhub.dto.FavoriteResponse;
import com.propertyhub.entity.Favorite;
import com.propertyhub.entity.Property;
import com.propertyhub.entity.User;
import com.propertyhub.exception.BadRequestException;
import com.propertyhub.exception.ResourceNotFoundException;
import com.propertyhub.repository.FavoriteRepository;
import com.propertyhub.repository.PropertyRepository;
import com.propertyhub.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FavoriteService {

    private final FavoriteRepository favoriteRepository;
    private final PropertyRepository propertyRepository;
    private final SecurityUtils securityUtils;
    private final PropertyService propertyService;

    public FavoriteResponse addFavorite(Long propertyId) {
        User buyer = securityUtils.getCurrentUser();

        if (favoriteRepository.existsByBuyerIdAndPropertyId(buyer.getId(), propertyId)) {
            throw new BadRequestException("Property is already in your favorites");
        }

        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + propertyId));

        Favorite favorite = Favorite.builder()
                .buyer(buyer)
                .property(property)
                .build();

        Favorite saved = favoriteRepository.save(favorite);
        return toResponse(saved);
    }

    public void removeFavorite(Long propertyId) {
        User buyer = securityUtils.getCurrentUser();
        Favorite favorite = favoriteRepository.findByBuyerIdAndPropertyId(buyer.getId(), propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Favorite not found for this property"));
        favoriteRepository.delete(favorite);
    }

    public List<FavoriteResponse> getMyFavorites() {
        User buyer = securityUtils.getCurrentUser();
        return favoriteRepository.findByBuyerId(buyer.getId()).stream().map(this::toResponse).toList();
    }

    private FavoriteResponse toResponse(Favorite favorite) {
        return FavoriteResponse.builder()
                .favoriteId(favorite.getId())
                .property(propertyService.toResponse(favorite.getProperty()))
                .createdAt(favorite.getCreatedAt())
                .build();
    }
}
