CREATE TABLE medical_records (
                                 id BIGINT AUTO_INCREMENT PRIMARY KEY,
                                 patient_id INT NOT NULL,                -- users.id (PATIENT)
                                 doctor_id INT NOT NULL,                 -- users.id (DOCTOR)
                                 nutritionist_id INT NULL,               -- users.id (NUTRITIONIST)
                                 appointment_id BIGINT NULL,             -- appointments.id
                                 diagnosis TEXT NOT NULL,
                                 prescription TEXT NOT NULL,
                                 notes TEXT NULL,
                                 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                                 updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Only one cascade path to users: patient CASCADE.
                                 CONSTRAINT fk_medical_patient       FOREIGN KEY (patient_id)
                                     REFERENCES users(id) ON DELETE CASCADE,
                                 CONSTRAINT fk_medical_doctor        FOREIGN KEY (doctor_id)
                                     REFERENCES users(id) ON DELETE NO ACTION,
                                 CONSTRAINT fk_medical_nutritionist  FOREIGN KEY (nutritionist_id)
                                     REFERENCES users(id) ON DELETE NO ACTION,

    -- IMPORTANT: NO ACTION here to avoid the multi-cascade path
    -- (users -> appointments CASCADE and users -> medical_records CASCADE).
                                 CONSTRAINT fk_medical_appointment   FOREIGN KEY (appointment_id)
                                     REFERENCES appointments(id) ON DELETE NO ACTION
);
