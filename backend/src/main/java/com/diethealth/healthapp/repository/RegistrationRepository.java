package com.diethealth.healthapp.repository;

import com.diethealth.healthapp.model.Registration;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RegistrationRepository extends JpaRepository<Registration, Long> {
    List<Registration> findByStatusOrderByCreatedAtDesc(String status);
    List<Registration> findByProfessionalIdOrderByCreatedAtDesc(Integer professionalId);
    Optional<Registration> findFirstByProfessionalIdOrderByCreatedAtDesc(Integer professionalId);
}
