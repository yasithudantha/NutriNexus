package com.diethealth.healthapp.repository;

import com.diethealth.healthapp.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    // For a user: personal + role-wide
    List<Notification> findByTargetUserIdOrTargetRoleOrderByDateSentDesc(Integer targetUserId, String targetRole);

    // Admin views
    List<Notification> findAllByOrderByDateSentDesc();
}
