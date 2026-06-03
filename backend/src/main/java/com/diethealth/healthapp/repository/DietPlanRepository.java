package com.diethealth.healthapp.repository;

import com.diethealth.healthapp.model.DietPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DietPlanRepository extends JpaRepository<DietPlan, Long> {


    List<DietPlan> findByPatientId(Integer patientId);

    // All diet plans created by a nutritionist
    List<DietPlan> findByNutritionistId(Integer nutritionistId);

    // All diet plans linked to a given medical record
    List<DietPlan> findByMedicalRecordId(Long medicalRecordId);
}
