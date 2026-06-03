package com.diethealth.healthapp.controller;

import com.diethealth.healthapp.model.DietPlan;
import com.diethealth.healthapp.model.MedicalRecord;
import com.diethealth.healthapp.model.User;
import com.diethealth.healthapp.repository.DietPlanRepository;
import com.diethealth.healthapp.repository.MedicalRecordRepository;
import com.diethealth.healthapp.repository.UserQuestionnaireRepository;
import com.diethealth.healthapp.repository.UserRepository;
import com.diethealth.healthapp.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/medical-records")
@RequiredArgsConstructor
public class MedicalRecordController {

    private final MedicalRecordRepository medicalRecordRepository;
    private final UserRepository userRepository;
    private final UserQuestionnaireRepository questionnaireRepository;
    private final DietPlanRepository dietPlanRepository;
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

    // Patients view own records
    @GetMapping
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> getMyRecords(@RequestHeader("Authorization") String tokenHeader) {
        User user = getLoggedInUser(tokenHeader);
        if (user == null) return ResponseEntity.status(401).body("Unauthorized");

        return ResponseEntity.ok(medicalRecordRepository.findByPatientId(user.getId()));
    }

    // Nutritionists view assigned patients’ records + questionnaire
    @GetMapping("/nutritionist/my")
    @PreAuthorize("hasRole('NUTRITIONIST')")
    public ResponseEntity<?> getMyPatientsRecords(@RequestHeader("Authorization") String tokenHeader) {
        User user = getLoggedInUser(tokenHeader);
        if (user == null) return ResponseEntity.status(401).body("Unauthorized");

        List<MedicalRecord> records = medicalRecordRepository.findByNutritionistId(user.getId());
        Map<Integer, Map<String, Object>> grouped = new HashMap<>();

        for (MedicalRecord record : records) {
            grouped.putIfAbsent(record.getPatientId(), new HashMap<>());
            Map<String, Object> patientData = grouped.get(record.getPatientId());

            patientData.computeIfAbsent("records", k -> new ArrayList<MedicalRecord>());
            ((List<MedicalRecord>) patientData.get("records")).add(record);

            if (!patientData.containsKey("questionnaire")) {
                questionnaireRepository.findByUserId(record.getPatientId())
                        .ifPresent(q -> patientData.put("questionnaire", q));
            }
        }

        return ResponseEntity.ok(grouped);
    }

    // Doctors view records they created
    @GetMapping("/my-patients")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<?> getMyCreatedRecords(@RequestHeader("Authorization") String tokenHeader) {
        User user = getLoggedInUser(tokenHeader);
        if (user == null) return ResponseEntity.status(401).body("Unauthorized");

        return ResponseEntity.ok(medicalRecordRepository.findByDoctorId(user.getId()));
    }

    // Doctors create medical record
    @PostMapping
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<?> createRecord(@RequestHeader("Authorization") String tokenHeader,
                                          @RequestBody Map<String, String> body) {
        User doctor = getLoggedInUser(tokenHeader);
        if (doctor == null) return ResponseEntity.status(401).body("Unauthorized");

        if (!body.containsKey("patientId") || !body.containsKey("diagnosis") || !body.containsKey("prescription")) {
            return ResponseEntity.badRequest().body("Missing required fields: patientId, diagnosis, prescription");
        }

        Integer patientId;
        try {
            patientId = Integer.parseInt(body.get("patientId"));
        } catch (NumberFormatException e) {
            return ResponseEntity.badRequest().body("Invalid patientId");
        }

        Integer nutritionistId = null;
        if (body.containsKey("nutritionistId")) {
            try {
                nutritionistId = Integer.parseInt(body.get("nutritionistId"));
                // validate role
                Optional<User> nutritionistOpt = userRepository.findById(nutritionistId);
                if (nutritionistOpt.isEmpty() || !"NUTRITIONIST".equals(nutritionistOpt.get().getRole())) {
                    return ResponseEntity.badRequest().body("Invalid nutritionistId: not a valid nutritionist");
                }
            } catch (NumberFormatException e) {
                return ResponseEntity.badRequest().body("Invalid nutritionistId");
            }
        }

        Long appointmentId = null;
        if (body.containsKey("appointmentId")) {
            try {
                appointmentId = Long.parseLong(body.get("appointmentId"));
            } catch (NumberFormatException e) {
                return ResponseEntity.badRequest().body("Invalid appointmentId");
            }
        }

        MedicalRecord record = MedicalRecord.builder()
                .patientId(patientId)
                .doctorId(doctor.getId())
                .nutritionistId(nutritionistId)
                .appointmentId(appointmentId)
                .diagnosis(body.get("diagnosis"))
                .prescription(body.get("prescription"))
                .notes(body.getOrDefault("notes", null))
                .build();

        return ResponseEntity.ok(medicalRecordRepository.save(record));
    }

    // Admin view all records
    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getAllRecords(@RequestHeader("Authorization") String tokenHeader) {
        User admin = getLoggedInUser(tokenHeader);
        if (admin == null) return ResponseEntity.status(401).body("Unauthorized");

        return ResponseEntity.ok(medicalRecordRepository.findAll());
    }

    // Doctors/Admin update record
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    public ResponseEntity<?> updateRecord(@PathVariable("id") Long id,
                                          @RequestHeader("Authorization") String tokenHeader,
                                          @RequestBody Map<String, String> body) {
        User user = getLoggedInUser(tokenHeader);
        if (user == null) return ResponseEntity.status(401).body("Unauthorized");

        return medicalRecordRepository.findById(id)
                .map(record -> {
                    if ("DOCTOR".equals(user.getRole()) && !record.getDoctorId().equals(user.getId())) {
                        return ResponseEntity.status(403).body("You can only update your own records");
                    }

                    if (body.containsKey("diagnosis")) record.setDiagnosis(body.get("diagnosis"));
                    if (body.containsKey("prescription")) record.setPrescription(body.get("prescription"));
                    if (body.containsKey("notes")) record.setNotes(body.get("notes"));

                    if (body.containsKey("nutritionistId")) {
                        try {
                            Integer nutritionistId = Integer.parseInt(body.get("nutritionistId"));
                            Optional<User> nutritionistOpt = userRepository.findById(nutritionistId);
                            if (nutritionistOpt.isEmpty() || !"NUTRITIONIST".equals(nutritionistOpt.get().getRole())) {
                                return ResponseEntity.badRequest().body("Invalid nutritionistId: not a valid nutritionist");
                            }
                            record.setNutritionistId(nutritionistId);
                        } catch (NumberFormatException e) {
                            return ResponseEntity.badRequest().body("Invalid nutritionistId");
                        }
                    }

                    return ResponseEntity.ok(medicalRecordRepository.save(record));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // Doctors/Admin delete record
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    public ResponseEntity<?> deleteRecord(@PathVariable("id") Long id,
                                          @RequestHeader("Authorization") String tokenHeader) {
        User user = getLoggedInUser(tokenHeader);
        if (user == null) return ResponseEntity.status(401).body("Unauthorized");

        return medicalRecordRepository.findById(id)
                .map(record -> {
                    if ("DOCTOR".equals(user.getRole()) && !record.getDoctorId().equals(user.getId())) {
                        return ResponseEntity.status(403).body("You can only delete your own records");
                    }

                    // Before deleting the medical record, nullify links in diet_plans
                    List<DietPlan> linkedPlans = dietPlanRepository.findByMedicalRecordId(record.getId());
                    for (DietPlan plan : linkedPlans) {
                        plan.setMedicalRecordId(null);
                    }
                    dietPlanRepository.saveAll(linkedPlans);

                    // Now safe to delete record
                    medicalRecordRepository.delete(record);

                    return ResponseEntity.ok("Record deleted successfully");
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
