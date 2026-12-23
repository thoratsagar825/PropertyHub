package com.propertyhub.dto;

import lombok.Data;

@Data
public class ContactPrivacyRequest {
    private boolean showPhonePublicly;
    private boolean allowWhatsappContact;
    private boolean allowEnquiries;
}
