package com.diethealth.healthapp.controller;

import com.diethealth.healthapp.model.User;
import com.diethealth.healthapp.repository.UserRepository;
import com.diethealth.healthapp.repository.UserQuestionnaireRepository;
import com.diethealth.healthapp.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository userRepository;
    private final UserQuestionnaireRepository questionnaireRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    // Register endpoint
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> request) {
        String email = trimOrNull(request.get("email"));
        String password = trimOrNull(request.get("password"));
        String fullName = trimOrNull(request.get("fullName"));
        String role = (trimOrNull(request.get("role")) == null ? "PATIENT" : request.get("role").trim())
                .toUpperCase(Locale.ROOT);

        Integer age = parseIntOrNull(request.get("age"));
        String gender = trimOrNull(request.get("gender"));
        String contactInfo = trimOrNull(request.get("contactInfo"));

        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest().body("Email is required");
        }
        if (password == null || password.isBlank()) {
            return ResponseEntity.badRequest().body("Password is required");
        }
        if (fullName == null || fullName.isBlank()) {
            return ResponseEntity.badRequest().body("Full name is required");
        }

        // Restrict allowed roles
        if (!role.matches("PATIENT|DOCTOR|NUTRITIONIST|ADMIN")) {
            return ResponseEntity.badRequest().body("Invalid role specified");
        }

        if (userRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.badRequest().body("Email already exists");
        }

        User newUser = User.builder()
                .email(email.toLowerCase(Locale.ROOT))
                .fullName(fullName)
                .password(passwordEncoder.encode(password))
                .role(role)
                .age(age)
                .gender(gender)
                .contactInfo(contactInfo)
                .build();

        userRepository.save(newUser);
        return ResponseEntity.ok("User registered successfully");
    }

    // Login endpoint with questionnaire check for patients
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> loginRequest) {
        String email = trimOrNull(loginRequest.get("email"));
        String password = trimOrNull(loginRequest.get("password"));

        if (email == null || email.isBlank() || password == null || password.isBlank()) {
            return ResponseEntity.badRequest().body("Email and password are required");
        }

        User user = userRepository.findByEmail(email.toLowerCase(Locale.ROOT)).orElse(null);
        if (user == null || !passwordEncoder.matches(password, user.getPassword())) {
            return ResponseEntity.status(401).body("Invalid email or password");
        }

        // Generate JWT token with role
        String token = jwtUtil.generateToken(user.getEmail(), user.getRole());

        // Patients must complete questionnaire
        boolean needsQuestionnaire = false;
        if ("PATIENT".equals(user.getRole())) {
            needsQuestionnaire = !questionnaireRepository.existsByUserId(user.getId());
        }

        Map<String, Object> response = new HashMap<>();
        response.put("token", token);
        response.put("email", user.getEmail());
        response.put("role", user.getRole());
        response.put("needsQuestionnaire", needsQuestionnaire);

        return ResponseEntity.ok(response);
    }

    private static String trimOrNull(String v) {
        return (v == null) ? null : v.trim();
    }

    private static Integer parseIntOrNull(String v) {
        if (v == null || v.isBlank()) return null;
        try { return Integer.valueOf(v.trim()); } catch (Exception e) { return null; }
    }
}
