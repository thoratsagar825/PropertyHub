package com.propertyhub.dto;

import com.propertyhub.entity.EnquiryStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class EnquiryStatusUpdateRequest {
    @NotNull(message = "Status is required")
    private EnquiryStatus status;
}
