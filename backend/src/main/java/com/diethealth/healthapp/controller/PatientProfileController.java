package com.diethealth.healthapp.controller;

import com.diethealth.healthapp.model.User;
import com.diethealth.healthapp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.Map;

@RestController
@RequestMapping("/api/patient/me")
@RequiredArgsConstructor
public class PatientProfileController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    // Patient get own profile
    @GetMapping
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> getMyProfile(Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).body("Unauthorized");
        }

        User user = userRepository.findByEmail(principal.getName()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(404).body("User not found");
        }
        return ResponseEntity.ok(user);
    }

    // Patient update own profile
    @PutMapping
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> updateMyProfile(@RequestBody Map<String, String> updates,
                                             Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).body("Unauthorized");
        }

        User user = userRepository.findByEmail(principal.getName()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(404).body("User not found");
        }

        if (updates.containsKey("fullName")) {
            String fullName = updates.get("fullName");
            if (fullName != null && !fullName.isBlank()) {
                user.setFullName(fullName);
            }
        }
        if (updates.containsKey("age")) {
            try {
                user.setAge(Integer.parseInt(updates.get("age")));
            } catch (NumberFormatException e) {
                return ResponseEntity.badRequest().body("Invalid age format");
            }
        }
        if (updates.containsKey("gender")) {
            user.setGender(updates.get("gender"));
        }
        if (updates.containsKey("contactInfo")) {
            user.setContactInfo(updates.get("contactInfo"));
        }

        return ResponseEntity.ok(userRepository.save(user));
    }

    // Patient change password
    @PutMapping("/change-password")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> changePassword(@RequestBody Map<String, String> body,
                                            Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).body("Unauthorized");
        }

        String oldPassword = body.get("oldPassword");
        String newPassword = body.get("newPassword");

        if (oldPassword == null || oldPassword.isBlank()) {
            return ResponseEntity.badRequest().body("Old password is required");
        }
        if (newPassword == null || newPassword.isBlank()) {
            return ResponseEntity.badRequest().body("New password cannot be empty");
        }

        User user = userRepository.findByEmail(principal.getName()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(404).body("User not found");
        }

        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            return ResponseEntity.status(400).body("Old password is incorrect");
        }
        if (passwordEncoder.matches(newPassword, user.getPassword())) {
            return ResponseEntity.status(400).body("New password must be different from old password");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        return ResponseEntity.ok("Password updated successfully");
    }
}
