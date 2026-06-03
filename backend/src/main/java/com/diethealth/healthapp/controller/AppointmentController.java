package com.diethealth.healthapp.controller;

import com.diethealth.healthapp.model.Appointment;
import com.diethealth.healthapp.model.MedicalRecord;
import com.diethealth.healthapp.model.User;
import com.diethealth.healthapp.repository.AppointmentRepository;
import com.diethealth.healthapp.repository.MedicalRecordRepository;
import com.diethealth.healthapp.repository.UserRepository;
import com.diethealth.healthapp.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/appointments")
@RequiredArgsConstructor
public class AppointmentController {

    private final AppointmentRepository appointmentRepository;
    private final MedicalRecordRepository medicalRecordRepository;
    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;

    // current logged-in use users
    private User getLoggedInUser(String tokenHeader) {
        if (tokenHeader == null || !tokenHeader.startsWith("Bearer ")) {
            return null;
        }
        String token = tokenHeader.substring(7);
        String email = jwtUtil.extractEmail(token);
        return userRepository.findByEmail(email).orElse(null);
    }

    // Patients See their own appointments / Admin See all
    @GetMapping
    @PreAuthorize("hasAnyRole('PATIENT','ADMIN')")
    public ResponseEntity<?> getMyAppointments(@RequestHeader("Authorization") String tokenHeader) {
        User user = getLoggedInUser(tokenHeader);
        if (user == null) return ResponseEntity.status(401).body("Invalid user");

        if ("PATIENT".equals(user.getRole())) {
            return ResponseEntity.ok(appointmentRepository.findByPatientId(user.getId()));
        } else {
            return ResponseEntity.ok(appointmentRepository.findAll()); // ADMIN
        }
    }

    // Patients Book appointment
    @PostMapping
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> bookAppointment(@RequestHeader("Authorization") String tokenHeader,
                                             @RequestBody Map<String, String> body) {
        User user = getLoggedInUser(tokenHeader);
        if (user == null) return ResponseEntity.status(401).body("Invalid user");

        Integer doctorId = Integer.parseInt(body.get("doctorId"));

        Appointment appointment = Appointment.builder()
                .patientId(user.getId())
                .doctorId(doctorId)
                .appointmentDateTime(LocalDateTime.parse(body.get("appointmentDateTime")))
                .status("SCHEDULED")
                .notes(body.getOrDefault("notes", null))
                .build();

        return ResponseEntity.ok(appointmentRepository.save(appointment));
    }

    // Admin Update status
    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateStatus(@PathVariable("id") Long id,
                                          @RequestBody Map<String, String> body) {
        return appointmentRepository.findById(id)
                .map(app -> {
                    app.setStatus(body.get("status"));
                    return ResponseEntity.ok(appointmentRepository.save(app));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // Patients Cancel their own appointment
    @PutMapping("/{id}/cancel")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> cancelAppointment(@PathVariable("id") Long id,
                                               @RequestHeader("Authorization") String tokenHeader) {
        User user = getLoggedInUser(tokenHeader);
        if (user == null) return ResponseEntity.status(401).body("Invalid user");

        return appointmentRepository.findById(id)
                .map(app -> {
                    if (!app.getPatientId().equals(user.getId())) {
                        return ResponseEntity.status(403).body("You can only cancel your own appointments");
                    }
                    if ("CANCELLED".equals(app.getStatus())) {
                        return ResponseEntity.badRequest().body("Appointment is already cancelled");
                    }
                    app.setStatus("CANCELLED");
                    return ResponseEntity.ok(appointmentRepository.save(app));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // Doctor Get only their appointments
    @GetMapping("/doctor/my")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<?> getDoctorAppointments(@RequestHeader("Authorization") String tokenHeader) {
        User doctor = getLoggedInUser(tokenHeader);
        if (doctor == null) return ResponseEntity.status(401).body("Invalid user");

        return ResponseEntity.ok(appointmentRepository.findByDoctorId(doctor.getId()));
    }

    // Doctor Mark appointment as completed
    @PutMapping("/{id}/complete")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<?> completeAppointment(@PathVariable("id") Long id,
                                                 @RequestHeader("Authorization") String tokenHeader) {
        User doctor = getLoggedInUser(tokenHeader);
        if (doctor == null) return ResponseEntity.status(401).body("Invalid user");

        return appointmentRepository.findById(id)
                .map(app -> {
                    if (!app.getDoctorId().equals(doctor.getId())) {
                        return ResponseEntity.status(403).body("You can only update your own appointments");
                    }
                    app.setStatus("COMPLETED");
                    return ResponseEntity.ok(appointmentRepository.save(app));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // Doctor Cancel appointment (with medical record cleanup)
    @PutMapping("/{id}/cancel-by-doctor")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<?> cancelAppointmentByDoctor(@PathVariable("id") Long id,
                                                       @RequestHeader("Authorization") String tokenHeader) {
        User doctor = getLoggedInUser(tokenHeader);
        if (doctor == null) return ResponseEntity.status(401).body("Invalid user");

        return appointmentRepository.findById(id)
                .map(app -> {
                    if (!app.getDoctorId().equals(doctor.getId())) {
                        return ResponseEntity.status(403).body("You can only cancel your own appointments");
                    }


                    List<MedicalRecord> records = medicalRecordRepository.findByAppointmentId(app.getId());
                    records.forEach(record -> {
                        record.setAppointmentId(null);
                        medicalRecordRepository.save(record);
                    });

                    app.setStatus("CANCELLED");
                    return ResponseEntity.ok(appointmentRepository.save(app));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // Doctor Add notes
    @PutMapping("/{id}/notes")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<?> addNotes(@PathVariable("id") Long id,
                                      @RequestBody Map<String, String> body,
                                      @RequestHeader("Authorization") String tokenHeader) {
        User doctor = getLoggedInUser(tokenHeader);
        if (doctor == null) return ResponseEntity.status(401).body("Invalid user");

        return appointmentRepository.findById(id)
                .map(app -> {
                    if (!app.getDoctorId().equals(doctor.getId())) {
                        return ResponseEntity.status(403).body("You can only update notes for your own appointments");
                    }
                    app.setNotes(body.get("notes"));
                    return ResponseEntity.ok(appointmentRepository.save(app));
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
