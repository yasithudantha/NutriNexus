package com.diethealth.healthapp.repository;

import com.diethealth.healthapp.model.MedicalRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MedicalRecordRepository extends JpaRepository<MedicalRecord, Long> {
    List<MedicalRecord> findByPatientId(Integer patientId);
    List<MedicalRecord> findByDoctorId(Integer doctorId);
    List<MedicalRecord> findByNutritionistId(Integer nutritionistId);

    // Add this:
    List<MedicalRecord> findByAppointmentId(Long appointmentId);
}
