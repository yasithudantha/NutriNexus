package com.diethealth.healthapp.model;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "diet_plans")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DietPlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "patient_id", nullable = false)
    private Integer patientId;

    @Column(name = "nutritionist_id")
    private Integer nutritionistId;

    @Column(name = "medical_record_id")
    private Long medicalRecordId;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(name = "meal_plan", nullable = false, columnDefinition = "NVARCHAR(MAX)")
    private String mealPlan;

    @Column(nullable = false, length = 255)
    private String goal;

    @Column(columnDefinition = "NVARCHAR(MAX)")
    private String notes;

    @Column(length = 100)
    private String type;

    private Double bmi;
    private Double bmr;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
}
