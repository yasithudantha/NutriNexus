package com.diethealth.healthapp.controller;

import com.diethealth.healthapp.model.Notification;
import com.diethealth.healthapp.model.User;
import com.diethealth.healthapp.repository.NotificationRepository;
import com.diethealth.healthapp.repository.UserRepository;
import com.diethealth.healthapp.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;

    // Extract logged-in user
    private User getLoggedInUser(String tokenHeader) {
        if (tokenHeader == null || !tokenHeader.startsWith("Bearer ")) {
            return null;
        }
        String token = tokenHeader.substring(7);
        String email = jwtUtil.extractEmail(token);
        return userRepository.findByEmail(email).orElse(null);
    }

    // ADMIN create notification
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> create(@RequestHeader("Authorization") String auth,
                                    @RequestBody Map<String, String> body) {
        User admin = getLoggedInUser(auth);
        if (admin == null) return ResponseEntity.status(401).body("Unauthorized");

        String message = body.get("message");
        if (message == null || message.isBlank()) {
            return ResponseEntity.badRequest().body("Message cannot be empty");
        }

        String targetRole = body.getOrDefault("targetRole", null);
        Integer targetUserId = null;
        try {
            if (body.containsKey("targetUserId") && body.get("targetUserId") != null && !body.get("targetUserId").isBlank()) {
                targetUserId = Integer.parseInt(body.get("targetUserId"));
            }
        } catch (NumberFormatException e) {
            return ResponseEntity.badRequest().body("Invalid targetUserId");
        }

        if ((targetRole == null || targetRole.isBlank()) && targetUserId == null) {
            return ResponseEntity.badRequest().body("Provide either targetRole or targetUserId");
        }

        Notification n = Notification.builder()
                .message(message.trim())
                .targetRole((targetRole != null && !targetRole.isBlank()) ? targetRole.toUpperCase(Locale.ROOT) : null)
                .targetUserId(targetUserId)
                .isRead(false)
                .build();

        return ResponseEntity.ok(notificationRepository.save(n));
    }

    // USER get their notifications
    @GetMapping
    public ResponseEntity<?> myNotifications(@RequestHeader("Authorization") String auth) {
        User user = getLoggedInUser(auth);
        if (user == null) return ResponseEntity.status(401).body("Unauthorized");

        return ResponseEntity.ok(
                notificationRepository.findByTargetUserIdOrTargetRoleOrderByDateSentDesc(user.getId(), user.getRole())
        );
    }

    // USER mark one notification as read
    @PutMapping("/{id}/read")
    public ResponseEntity<?> markRead(@RequestHeader("Authorization") String auth,
                                      @PathVariable("id") Long id) {
        User user = getLoggedInUser(auth);
        if (user == null) return ResponseEntity.status(401).body("Unauthorized");

        return notificationRepository.findById(id)
                .map(n -> {
                    boolean isMine =
                            (n.getTargetUserId() != null && n.getTargetUserId().equals(user.getId())) ||
                                    (n.getTargetRole() != null && n.getTargetRole().equalsIgnoreCase(user.getRole()));

                    if (!isMine && !"ADMIN".equals(user.getRole())) {
                        return ResponseEntity.status(403).body("Not allowed to mark this notification");
                    }

                    n.setIsRead(true);
                    return ResponseEntity.ok(notificationRepository.save(n));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ADMIN list all notifications
    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> all(@RequestHeader("Authorization") String auth) {
        User admin = getLoggedInUser(auth);
        if (admin == null) return ResponseEntity.status(401).body("Unauthorized");

        return ResponseEntity.ok(notificationRepository.findAllByOrderByDateSentDesc());
    }

    // ADMIN delete a notification
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> delete(@RequestHeader("Authorization") String auth,
                                    @PathVariable("id") Long id) {
        User admin = getLoggedInUser(auth);
        if (admin == null) return ResponseEntity.status(401).body("Unauthorized");

        return notificationRepository.findById(id)
                .map(n -> {
                    notificationRepository.delete(n);
                    return ResponseEntity.ok("Notification deleted");
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
