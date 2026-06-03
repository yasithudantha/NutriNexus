package com.diethealth.healthapp.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Entity
@Table(name = "user_questionnaire")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserQuestionnaire {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // when login at one time
    @Column(nullable = false, unique = true)
    private Integer userId;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private Integer age;

    @Column(nullable = false)
    private String gender;

    // Use DECIMAL with precision/scale
    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal heightCm;

    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal weightKg;

    private String chronicConditions; // comma-separated
    private String smokingDrinking;   // free-form summary

    @Column(nullable = false)
    private String dietType;

    @Column(nullable = false)
    private String goal;

    @Column(precision = 5, scale = 2)
    private BigDecimal targetWeight; // optional

    @Column(nullable = false)
    private String timeline;

    private LocalTime wakeupTime;
    private LocalTime sleepTime;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;
}
