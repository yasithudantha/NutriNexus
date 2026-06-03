package com.diethealth.healthapp.controller;

import com.diethealth.healthapp.model.ProgressMetric;
import com.diethealth.healthapp.model.User;
import com.diethealth.healthapp.repository.ProgressMetricRepository;
import com.diethealth.healthapp.repository.UserRepository;
import com.diethealth.healthapp.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/progress")
@RequiredArgsConstructor
public class ProgressMetricController {

    private final ProgressMetricRepository progressMetricRepository;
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

    // Patients Log new progress
    @PostMapping
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> logProgress(@RequestHeader("Authorization") String tokenHeader,
                                         @RequestBody Map<String, String> body) {
        User user = getLoggedInUser(tokenHeader);
        if (user == null) return ResponseEntity.status(401).body("Unauthorized");

        Double weight = null;
        Double bloodSugar = null;

        try {
            if (body.containsKey("weight")) {
                weight = Double.parseDouble(body.get("weight"));
            }
            if (body.containsKey("bloodSugar")) {
                bloodSugar = Double.parseDouble(body.get("bloodSugar"));
            }
        } catch (NumberFormatException e) {
            return ResponseEntity.badRequest().body("Invalid numeric input for weight or bloodSugar");
        }

        ProgressMetric metric = ProgressMetric.builder()
                .userId(user.getId())
                .weight(weight)
                .bloodPressure(body.getOrDefault("bloodPressure", null))
                .bloodSugar(bloodSugar)
                .build();

        return ResponseEntity.ok(progressMetricRepository.save(metric));
    }

    // Patients view own progress history
    @GetMapping
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> getMyProgress(@RequestHeader("Authorization") String tokenHeader) {
        User user = getLoggedInUser(tokenHeader);
        if (user == null) return ResponseEntity.status(401).body("Unauthorized");

        return ResponseEntity.ok(progressMetricRepository.findByUserIdOrderByDateRecordedDesc(user.getId()));
    }

    // Patients update a metric
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> updateProgress(@PathVariable("id") Long id,
                                            @RequestHeader("Authorization") String tokenHeader,
                                            @RequestBody Map<String, String> body) {
        User user = getLoggedInUser(tokenHeader);
        if (user == null) return ResponseEntity.status(401).body("Unauthorized");

        return progressMetricRepository.findById(id)
                .map(metric -> {
                    if (!metric.getUserId().equals(user.getId())) {
                        return ResponseEntity.status(403).body("You can only update your own progress");
                    }
                    try {
                        if (body.containsKey("weight")) {
                            metric.setWeight(Double.parseDouble(body.get("weight")));
                        }
                        if (body.containsKey("bloodPressure")) {
                            metric.setBloodPressure(body.get("bloodPressure"));
                        }
                        if (body.containsKey("bloodSugar")) {
                            metric.setBloodSugar(Double.parseDouble(body.get("bloodSugar")));
                        }
                    } catch (NumberFormatException e) {
                        return ResponseEntity.badRequest().body("Invalid numeric input");
                    }
                    return ResponseEntity.ok(progressMetricRepository.save(metric));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // Patients delete a metric
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> deleteProgress(@PathVariable("id") Long id,
                                            @RequestHeader("Authorization") String tokenHeader) {
        User user = getLoggedInUser(tokenHeader);
        if (user == null) return ResponseEntity.status(401).body("Unauthorized");

        return progressMetricRepository.findById(id)
                .map(metric -> {
                    if (!metric.getUserId().equals(user.getId())) {
                        return ResponseEntity.status(403).body("You can only delete your own progress");
                    }
                    progressMetricRepository.delete(metric);
                    return ResponseEntity.ok("Progress deleted successfully");
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // Doctor / Nutritionist / Admin view progress
    @GetMapping("/{patientId}")
    @PreAuthorize("hasAnyRole('DOCTOR','NUTRITIONIST','ADMIN')")
    public ResponseEntity<?> getPatientProgress(@RequestHeader("Authorization") String tokenHeader,
                                                @PathVariable("patientId") Integer patientId) {
        User user = getLoggedInUser(tokenHeader);
        if (user == null) return ResponseEntity.status(401).body("Unauthorized");

        return ResponseEntity.ok(progressMetricRepository.findByUserIdOrderByDateRecordedDesc(patientId));
    }
}
