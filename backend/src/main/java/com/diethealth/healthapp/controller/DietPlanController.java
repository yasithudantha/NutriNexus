package com.diethealth.healthapp.controller;

import com.diethealth.healthapp.model.DietPlan;
import com.diethealth.healthapp.model.MedicalRecord;
import com.diethealth.healthapp.model.User;
import com.diethealth.healthapp.model.UserQuestionnaire;
import com.diethealth.healthapp.repository.DietPlanRepository;
import com.diethealth.healthapp.repository.MedicalRecordRepository;
import com.diethealth.healthapp.repository.UserQuestionnaireRepository;
import com.diethealth.healthapp.repository.UserRepository;
import com.diethealth.healthapp.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

// Strategy imports
import com.diethealth.healthapp.diet.strategy.BmiStrategy;
import com.diethealth.healthapp.diet.strategy.BmrStrategy;

import java.util.*;

@RestController
@RequestMapping("/api/diet-plans")
@RequiredArgsConstructor
public class DietPlanController {

    private final DietPlanRepository dietPlanRepository;
    private final MedicalRecordRepository medicalRecordRepository;
    private final UserRepository userRepository;
    private final UserQuestionnaireRepository questionnaireRepository;
    private final JwtUtil jwtUtil;

    // Strategy beans (default implementations keep behavior identical)
    private final BmiStrategy bmiStrategy;
    private final BmrStrategy bmrStrategy;

    // Extract logged-in user
    private User getLoggedInUser(String tokenHeader) {
        if (tokenHeader == null || !tokenHeader.startsWith("Bearer ")) {
            return null;
        }
        String token = tokenHeader.substring(7);
        String email = jwtUtil.extractEmail(token);
        return userRepository.findByEmail(email).orElse(null);
    }

    // Patients view their own diet plans
    @GetMapping
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> getMyDietPlans(@RequestHeader("Authorization") String tokenHeader) {
        User user = getLoggedInUser(tokenHeader);
        if (user == null) return ResponseEntity.status(401).body("Unauthorized");

        List<DietPlan> plans = dietPlanRepository.findByPatientId(user.getId());

        List<Map<String, Object>> response = plans.stream().map(plan -> {
            Map<String, Object> dto = new HashMap<>();
            dto.put("dietPlan", plan);

            if (plan.getMedicalRecordId() != null) {
                medicalRecordRepository.findById(plan.getMedicalRecordId())
                        .ifPresent(record -> dto.put("medicalRecord", record));
            }

            dto.put("bmi", plan.getBmi());
            dto.put("bmr", plan.getBmr());
            return dto;
        }).toList();

        return ResponseEntity.ok(response);
    }

    // Nutritionists view diet plans they created
    @GetMapping("/my")
    @PreAuthorize("hasRole('NUTRITIONIST')")
    public ResponseEntity<?> getMyCreatedPlans(@RequestHeader("Authorization") String tokenHeader) {
        User user = getLoggedInUser(tokenHeader);
        if (user == null) return ResponseEntity.status(401).body("Unauthorized");

        return ResponseEntity.ok(dietPlanRepository.findByNutritionistId(user.getId()));
    }

    // Admin view all diet plans
    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getAllDietPlans(@RequestHeader("Authorization") String tokenHeader) {
        User user = getLoggedInUser(tokenHeader);
        if (user == null) return ResponseEntity.status(401).body("Unauthorized");

        return ResponseEntity.ok(dietPlanRepository.findAll());
    }

    // Nutritionists create diet plan
    @PostMapping
    @PreAuthorize("hasRole('NUTRITIONIST')")
    public ResponseEntity<?> createDietPlan(@RequestHeader("Authorization") String tokenHeader,
                                            @RequestBody Map<String, String> body) {
        User user = getLoggedInUser(tokenHeader);
        if (user == null) return ResponseEntity.status(401).body("Unauthorized");

        // Validate required fields
        if (!body.containsKey("patientId") || !body.containsKey("title") || !body.containsKey("mealPlan")) {
            return ResponseEntity.badRequest().body("Missing required fields: patientId, title, mealPlan");
        }

        Integer patientId;
        try {
            patientId = Integer.parseInt(body.get("patientId"));
        } catch (NumberFormatException e) {
            return ResponseEntity.badRequest().body("Invalid patientId");
        }

        Long medicalRecordId = null;
        if (body.containsKey("medicalRecordId")) {
            try {
                medicalRecordId = Long.parseLong(body.get("medicalRecordId"));
            } catch (NumberFormatException e) {
                return ResponseEntity.badRequest().body("Invalid medicalRecordId");
            }
        }

        // Validate medical record belongs to patient
        if (medicalRecordId != null) {
            Optional<MedicalRecord> recordOpt = medicalRecordRepository.findById(medicalRecordId);
            if (recordOpt.isEmpty() || !recordOpt.get().getPatientId().equals(patientId)) {
                return ResponseEntity.badRequest().body("Invalid medical record for this patient");
            }
        }

        // Compute BMI/BMR using strategies (behavior identical to previous helpers)
        Optional<UserQuestionnaire> qOpt = questionnaireRepository.findByUserId(patientId);
        Double bmi = qOpt.map(q -> bmiStrategy.calculate(q.getWeightKg(), q.getHeightCm())).orElse(null);
        Double bmr = qOpt.map(bmrStrategy::calculate).orElse(null);

        DietPlan plan = DietPlan.builder()
                .patientId(patientId)
                .nutritionistId(user.getId())
                .medicalRecordId(medicalRecordId)
                .title(body.get("title"))
                .mealPlan(body.get("mealPlan"))
                .goal(body.getOrDefault("goal", "General"))
                .type(body.getOrDefault("type", null))
                .notes(body.getOrDefault("notes", null))
                .bmi(bmi)
                .bmr(bmr)
                .build();

        return ResponseEntity.ok(dietPlanRepository.save(plan));
    }

    // Nutritionists/Admin update diet plan
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('NUTRITIONIST','ADMIN')")
    public ResponseEntity<?> updateDietPlan(@PathVariable("id") Long id,
                                            @RequestHeader("Authorization") String tokenHeader,
                                            @RequestBody Map<String, String> body) {
        User user = getLoggedInUser(tokenHeader);
        if (user == null) return ResponseEntity.status(401).body("Unauthorized");

        return dietPlanRepository.findById(id)
                .map(plan -> {
                    // Nutritionists can only edit their own plans
                    if ("NUTRITIONIST".equals(user.getRole()) && !plan.getNutritionistId().equals(user.getId())) {
                        return ResponseEntity.status(403).body("You can only update your own plans");
                    }

                    if (body.containsKey("title")) plan.setTitle(body.get("title"));
                    if (body.containsKey("mealPlan")) plan.setMealPlan(body.get("mealPlan"));
                    if (body.containsKey("notes")) plan.setNotes(body.get("notes"));
                    if (body.containsKey("goal")) plan.setGoal(body.get("goal"));
                    if (body.containsKey("type")) plan.setType(body.get("type"));

                    // Recalculate BMI/BMR with strategies (same formulas as before)
                    questionnaireRepository.findByUserId(plan.getPatientId())
                            .ifPresent(q -> {
                                plan.setBmi(bmiStrategy.calculate(q.getWeightKg(), q.getHeightCm()));
                                plan.setBmr(bmrStrategy.calculate(q));
                            });

                    return ResponseEntity.ok(dietPlanRepository.save(plan));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // Nutritionists/Admin delete diet plan
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('NUTRITIONIST','ADMIN')")
    public ResponseEntity<?> deleteDietPlan(@PathVariable("id") Long id,
                                            @RequestHeader("Authorization") String tokenHeader) {
        User user = getLoggedInUser(tokenHeader);
        if (user == null) return ResponseEntity.status(401).body("Unauthorized");

        return dietPlanRepository.findById(id)
                .map(plan -> {
                    if ("NUTRITIONIST".equals(user.getRole()) && !plan.getNutritionistId().equals(user.getId())) {
                        return ResponseEntity.status(403).body("You can only delete your own plans");
                    }
                    dietPlanRepository.delete(plan);
                    return ResponseEntity.ok("Diet plan deleted successfully");
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
