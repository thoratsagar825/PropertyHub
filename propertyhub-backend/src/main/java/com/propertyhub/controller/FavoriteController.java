package com.propertyhub.controller;

import com.propertyhub.dto.ApiResponse;
import com.propertyhub.dto.FavoriteResponse;
import com.propertyhub.service.FavoriteService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/favorites")
@RequiredArgsConstructor
public class FavoriteController {

    private final FavoriteService favoriteService;

    @PostMapping("/{propertyId}")
    public ResponseEntity<FavoriteResponse> addFavorite(@PathVariable Long propertyId) {
        return ResponseEntity.status(HttpStatus.CREATED).body(favoriteService.addFavorite(propertyId));
    }

    @DeleteMapping("/{propertyId}")
    public ResponseEntity<ApiResponse> removeFavorite(@PathVariable Long propertyId) {
        favoriteService.removeFavorite(propertyId);
        return ResponseEntity.ok(ApiResponse.builder().success(true).message("Removed from favorites").build());
    }

    @GetMapping
    public ResponseEntity<List<FavoriteResponse>> getMyFavorites() {
        return ResponseEntity.ok(favoriteService.getMyFavorites());
    }
}
