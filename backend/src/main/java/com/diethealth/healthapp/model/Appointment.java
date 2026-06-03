package com.diethealth.healthapp.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "appointments")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Appointment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;  // BIGINT in DB

    @Column(nullable = false)
    private Integer patientId;  // FK users.id

    @Column(nullable = false)
    private Integer doctorId;   // FK users.id

    @Column(nullable = false, name = "appointment_date_time")
    private LocalDateTime appointmentDateTime;

    @Column(nullable = false)
    private String status;  // SCHEDULED, CANCELLED, COMPLETED"

    private String notes;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;
}
