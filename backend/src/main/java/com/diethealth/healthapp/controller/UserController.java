package com.diethealth.healthapp.controller;

import com.diethealth.healthapp.model.User;
import com.diethealth.healthapp.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    // repositories needed for deletion checks
    private final AppointmentRepository appointmentRepository;
    private final MedicalRecordRepository medicalRecordRepository;
    private final DietPlanRepository dietPlanRepository;

    // Admin create user
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createUser(@RequestBody User user) {
        if (user.getEmail() == null || user.getEmail().isBlank()) {
            return ResponseEntity.badRequest().body("Email is required");
        }
        if (user.getPassword() == null || user.getPassword().isBlank()) {
            return ResponseEntity.badRequest().body("Password is required");
        }
        if (userRepository.existsByEmail(user.getEmail())) {
            return ResponseEntity.badRequest().body("Email already exists");
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        return ResponseEntity.ok(userRepository.save(user));
    }

    // Admin get all users
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // Admin get user by ID
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<User> getUserById(@PathVariable("id") Integer id) {
        return userRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/doctors")
    @PreAuthorize("hasAnyRole('PATIENT','ADMIN')")
    public ResponseEntity<?> getDoctors() {
        return ResponseEntity.ok(userRepository.findByRole("DOCTOR"));
    }
    // Nutritionists list for doctors, admins, and patients
    @GetMapping("/nutritionists")
    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN','PATIENT')")
    public ResponseEntity<?> getNutritionists() {
        return ResponseEntity.ok(userRepository.findByRole("NUTRITIONIST"));
    }

    // Admin update user
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateUser(@PathVariable("id") Integer id, @RequestBody User userDetails) {
        return userRepository.findById(id)
                .map(user -> {
                    if (userDetails.getFullName() != null) user.setFullName(userDetails.getFullName());
                    if (userDetails.getEmail() != null && !userDetails.getEmail().isBlank()) {
                        if (!user.getEmail().equals(userDetails.getEmail()) && userRepository.existsByEmail(userDetails.getEmail())) {
                            return ResponseEntity.badRequest().body("Email already exists");
                        }
                        user.setEmail(userDetails.getEmail());
                    }
                    if (userDetails.getRole() != null) user.setRole(userDetails.getRole());
                    if (userDetails.getAge() != null) user.setAge(userDetails.getAge());
                    if (userDetails.getGender() != null) user.setGender(userDetails.getGender());
                    if (userDetails.getContactInfo() != null) user.setContactInfo(userDetails.getContactInfo());

                    if (userDetails.getPassword() != null && !userDetails.getPassword().isBlank()) {
                        user.setPassword(passwordEncoder.encode(userDetails.getPassword()));
                    }

                    return ResponseEntity.ok(userRepository.save(user));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // Admin delete user
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteUser(@PathVariable("id") Integer id) {
        return userRepository.findById(id)
                .map(user -> {
                    String role = user.getRole();

                    if ("DOCTOR".equalsIgnoreCase(role)) {
                        boolean hasAppointments = !appointmentRepository.findByDoctorId(user.getId()).isEmpty();
                        boolean hasRecords = !medicalRecordRepository.findByDoctorId(user.getId()).isEmpty();

                        if (hasAppointments || hasRecords) {
                            return ResponseEntity.badRequest().body(
                                    Map.of(
                                            "error", "Doctor cannot be deleted",
                                            "reason", "This doctor still has linked appointments or medical records.",
                                            "suggestion", "Please reassign these appointments/records to another doctor or delete them before retrying."
                                    )
                            );
                        }
                    }

                    if ("NUTRITIONIST".equalsIgnoreCase(role)) {
                        boolean hasPlans = !dietPlanRepository.findByNutritionistId(user.getId()).isEmpty();
                        boolean hasRecords = !medicalRecordRepository.findByNutritionistId(user.getId()).isEmpty();

                        if (hasPlans || hasRecords) {
                            return ResponseEntity.badRequest().body(
                                    Map.of(
                                            "error", "Nutritionist cannot be deleted",
                                            "reason", "This nutritionist still has linked diet plans or medical records.",
                                            "suggestion", "Please reassign these diet plans/records to another nutritionist or delete them before retrying."
                                    )
                            );
                        }
                    }

                    // Patients cascade delete safely, Admins usually no dependencies
                    userRepository.delete(user);
                    return ResponseEntity.ok(Map.of(
                            "message", "User deleted successfully",
                            "deletedUserId", id,
                            "role", role
                    ));
                })
                .orElse(ResponseEntity.status(404).body(Map.of(
                        "error", "User not found",
                        "id", id
                )));
    }
}