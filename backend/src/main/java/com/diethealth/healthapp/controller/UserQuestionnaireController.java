package com.diethealth.healthapp.controller;

import com.diethealth.healthapp.model.User;
import com.diethealth.healthapp.model.UserQuestionnaire;
import com.diethealth.healthapp.repository.UserQuestionnaireRepository;
import com.diethealth.healthapp.repository.UserRepository;
import com.diethealth.healthapp.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalTime;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/questionnaire")
@RequiredArgsConstructor
public class UserQuestionnaireController {

    private final UserQuestionnaireRepository questionnaireRepository;
    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;

    private User getLoggedInUser(String tokenHeader) {
        if (tokenHeader == null || !tokenHeader.startsWith("Bearer ")) return null;
        String token = tokenHeader.substring(7);
        String email = jwtUtil.extractEmail(token);
        return userRepository.findByEmail(email).orElse(null);
    }

    // PATIENT create
    @PostMapping
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> create(@RequestHeader("Authorization") String auth,
                                    @RequestBody Map<String, String> body) {
        User user = getLoggedInUser(auth);
        if (user == null || !"PATIENT".equals(user.getRole())) {
            return ResponseEntity.status(403).body("Access denied");
        }
        if (questionnaireRepository.existsByUserId(user.getId())) {
            return ResponseEntity.badRequest().body("Questionnaire already submitted");
        }

        try {
            UserQuestionnaire q = UserQuestionnaire.builder()
                    .userId(user.getId())
                    .name(body.get("name"))
                    .age(Integer.parseInt(body.get("age")))
                    .gender(body.get("gender"))
                    .heightCm(new BigDecimal(body.get("height")))
                    .weightKg(new BigDecimal(body.get("weight")))
                    .chronicConditions(body.getOrDefault("chronicConditions", null))
                    .smokingDrinking(body.getOrDefault("smokingDrinking", null))
                    .dietType(body.get("dietType"))
                    .goal(body.get("goal"))
                    .targetWeight(body.containsKey("targetWeight") && body.get("targetWeight") != null && !body.get("targetWeight").isBlank()
                            ? new BigDecimal(body.get("targetWeight")) : null)
                    .timeline(body.get("timeline"))
                    .wakeupTime(body.containsKey("wakeupTime") && body.get("wakeupTime") != null && !body.get("wakeupTime").isBlank()
                            ? LocalTime.parse(body.get("wakeupTime")) : null)
                    .sleepTime(body.containsKey("sleepTime") && body.get("sleepTime") != null && !body.get("sleepTime").isBlank()
                            ? LocalTime.parse(body.get("sleepTime")) : null)
                    .build();

            return ResponseEntity.ok(questionnaireRepository.save(q));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Invalid payload: " + e.getMessage());
        }
    }

    // PATIENT get own
    @GetMapping("/me")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> getMine(@RequestHeader("Authorization") String auth) {
        User user = getLoggedInUser(auth);
        if (user == null || !"PATIENT".equals(user.getRole())) {
            return ResponseEntity.status(403).body("Access denied");
        }
        Optional<UserQuestionnaire> q = questionnaireRepository.findByUserId(user.getId());
        return q.<ResponseEntity<?>>map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.ok().body(null));
    }

    // PATIENT update own
    @PutMapping("/me")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> updateMine(@RequestHeader("Authorization") String auth,
                                        @RequestBody Map<String, String> body) {
        User user = getLoggedInUser(auth);
        if (user == null || !"PATIENT".equals(user.getRole())) {
            return ResponseEntity.status(403).body("Access denied");
        }

        return questionnaireRepository.findByUserId(user.getId())
                .map(q -> {
                    if (body.containsKey("name")) q.setName(body.get("name"));
                    if (body.containsKey("age")) q.setAge(Integer.parseInt(body.get("age")));
                    if (body.containsKey("gender")) q.setGender(body.get("gender"));
                    if (body.containsKey("height")) q.setHeightCm(new BigDecimal(body.get("height")));
                    if (body.containsKey("weight")) q.setWeightKg(new BigDecimal(body.get("weight")));
                    if (body.containsKey("chronicConditions")) q.setChronicConditions(body.get("chronicConditions"));
                    if (body.containsKey("smokingDrinking")) q.setSmokingDrinking(body.get("smokingDrinking"));
                    if (body.containsKey("dietType")) q.setDietType(body.get("dietType"));
                    if (body.containsKey("goal")) q.setGoal(body.get("goal"));
                    if (body.containsKey("targetWeight")) {
                        String v = body.get("targetWeight");
                        q.setTargetWeight((v == null || v.isBlank()) ? null : new BigDecimal(v));
                    }
                    if (body.containsKey("timeline")) q.setTimeline(body.get("timeline"));
                    if (body.containsKey("wakeupTime")) {
                        String v = body.get("wakeupTime");
                        q.setWakeupTime((v == null || v.isBlank()) ? null : LocalTime.parse(v));
                    }
                    if (body.containsKey("sleepTime")) {
                        String v = body.get("sleepTime");
                        q.setSleepTime((v == null || v.isBlank()) ? null : LocalTime.parse(v));
                    }
                    return ResponseEntity.ok(questionnaireRepository.save(q));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // DOCTOR / NUTRITIONIST / ADMIN view a patient’s questionnaire
    @GetMapping("/{patientId}")
    @PreAuthorize("hasAnyRole('DOCTOR','NUTRITIONIST','ADMIN')") // explicitly guard
    public ResponseEntity<?> getByPatient(@RequestHeader("Authorization") String auth,
                                          @PathVariable("patientId") Integer patientId) {
        User user = getLoggedInUser(auth);
        if (user == null || !( "DOCTOR".equals(user.getRole()) || "NUTRITIONIST".equals(user.getRole()) || "ADMIN".equals(user.getRole()) )) {
            return ResponseEntity.status(403).body("Access denied");
        }
        return questionnaireRepository.findByUserId(patientId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
