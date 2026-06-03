package com.diethealth.healthapp.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, columnDefinition = "NVARCHAR(MAX)")
    private String message;

    // all users or one user
    private String targetRole;   // PATIENT / DOCTOR / NUTRITIONIST / ADMIN
    private Integer targetUserId;

    @Column(nullable = false)
    private Boolean isRead;

    @CreationTimestamp
    @Column(name = "date_sent", nullable = false, updatable = false)
    private LocalDateTime dateSent;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;
}
