package com.propertyhub.dto;

import com.propertyhub.entity.PropertyStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class PropertyStatusUpdateRequest {
    @NotNull(message = "Status is required")
    private PropertyStatus status;
}
