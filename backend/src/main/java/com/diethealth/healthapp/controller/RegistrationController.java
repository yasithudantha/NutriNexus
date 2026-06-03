package com.diethealth.healthapp.controller;

import com.diethealth.healthapp.model.Notification;
import com.diethealth.healthapp.model.Registration;
import com.diethealth.healthapp.model.User;
import com.diethealth.healthapp.repository.NotificationRepository;
import com.diethealth.healthapp.repository.RegistrationRepository;
import com.diethealth.healthapp.repository.UserRepository;
import com.diethealth.healthapp.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Locale;
import java.util.Optional;

@RestController
@RequestMapping("/api/registrations")
@RequiredArgsConstructor
public class RegistrationController {

    private final RegistrationRepository registrationRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final JwtUtil jwtUtil;

    // resolve current User safely
    private User getLoggedInUser(String tokenHeader) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() != null) {
            String email = String.valueOf(auth.getPrincipal());
            Optional<User> u = userRepository.findByEmail(email);
            if (u.isPresent()) return u.get();
        }

        if (tokenHeader == null || !tokenHeader.startsWith("Bearer ")) return null;
        String token = tokenHeader.substring(7);
        String email;
        try {
            email = jwtUtil.extractEmail(token);
        } catch (Exception e) {
            return null;
        }
        if (email == null || email.isBlank()) return null;
        return userRepository.findByEmail(email).orElse(null);
    }

    // Professionals submit registration
    @PostMapping
    @PreAuthorize("hasAnyRole('DOCTOR','NUTRITIONIST')")
    public ResponseEntity<?> submitRegistration(@RequestHeader("Authorization") String authHeader) {
        User user = getLoggedInUser(authHeader);
        if (user == null) return ResponseEntity.status(401).body("Unauthorized");

        // Prevent duplicate active requests
        Optional<Registration> latest =
                registrationRepository.findFirstByProfessionalIdOrderByCreatedAtDesc(user.getId());
        if (latest.isPresent() && "PENDING".equalsIgnoreCase(latest.get().getStatus())) {
            return ResponseEntity.badRequest().body("You already have a pending registration");
        }

        Registration reg = Registration.builder()
                .professionalId(user.getId())
                .status("PENDING")
                .build();

        return ResponseEntity.ok(registrationRepository.save(reg));
    }

    // Professional view latest submission
    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('DOCTOR','NUTRITIONIST')")
    public ResponseEntity<?> myRegistration(@RequestHeader("Authorization") String authHeader) {
        User user = getLoggedInUser(authHeader);
        if (user == null) return ResponseEntity.status(401).body("Unauthorized");

        return registrationRepository.findFirstByProfessionalIdOrderByCreatedAtDesc(user.getId())
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.ok().build());
    }

    // ADMIN list all registrations
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> listAll(@RequestHeader("Authorization") String authHeader,
                                     @RequestParam(value = "status", required = false) String status) {
        User admin = getLoggedInUser(authHeader);
        if (admin == null) return ResponseEntity.status(401).body("Unauthorized");

        if (status != null && !status.isBlank()) {
            return ResponseEntity.ok(
                    registrationRepository.findByStatusOrderByCreatedAtDesc(status.toUpperCase(Locale.ROOT))
            );
        }
        return ResponseEntity.ok(registrationRepository.findAll());
    }

    // ADMIN approve registration
    @PutMapping("/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> approve(@RequestHeader("Authorization") String authHeader,
                                     @PathVariable("id") Long id) {
        User admin = getLoggedInUser(authHeader);
        if (admin == null) return ResponseEntity.status(401).body("Unauthorized");

        return registrationRepository.findById(id)
                .map(reg -> {
                    reg.setStatus("APPROVED");
                    Registration saved = registrationRepository.save(reg);

                    Notification n = Notification.builder()
                            .message("Your registration has been approved")
                            .targetUserId(reg.getProfessionalId())
                            .isRead(false)
                            .build();
                    notificationRepository.save(n);

                    return ResponseEntity.ok(saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ADMIN reject registration
    @PutMapping("/{id}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> reject(@RequestHeader("Authorization") String authHeader,
                                    @PathVariable("id") Long id) {
        User admin = getLoggedInUser(authHeader);
        if (admin == null) return ResponseEntity.status(401).body("Unauthorized");

        return registrationRepository.findById(id)
                .map(reg -> {
                    reg.setStatus("REJECTED");
                    Registration saved = registrationRepository.save(reg);

                    Notification n = Notification.builder()
                            .message("Your registration has been rejected")
                            .targetUserId(reg.getProfessionalId())
                            .isRead(false)
                            .build();
                    notificationRepository.save(n);

                    return ResponseEntity.ok(saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ADMIN delete registration
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> delete(@RequestHeader("Authorization") String authHeader,
                                    @PathVariable("id") Long id) {
        User admin = getLoggedInUser(authHeader);
        if (admin == null) return ResponseEntity.status(401).body("Unauthorized");

        return registrationRepository.findById(id)
                .map(r -> {
                    registrationRepository.delete(r);
                    return ResponseEntity.ok("Registration deleted");
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
