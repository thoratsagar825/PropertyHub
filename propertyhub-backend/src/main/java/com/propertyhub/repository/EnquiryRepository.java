package com.propertyhub.repository;

import com.propertyhub.entity.Enquiry;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EnquiryRepository extends JpaRepository<Enquiry, Long> {
    List<Enquiry> findBySellerId(Long sellerId);
    List<Enquiry> findByBuyerId(Long buyerId);
}
