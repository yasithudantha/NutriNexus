package com.diethealth.healthapp.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "progress_metrics")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProgressMetric {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Integer userId;
    private Double weight;
    private String bloodPressure;
    private Double bloodSugar;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime dateRecorded;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;
}
