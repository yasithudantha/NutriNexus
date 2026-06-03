CREATE TABLE appointments (
                              id BIGINT AUTO_INCREMENT PRIMARY KEY,
                              patient_id INT NOT NULL,                -- users.id (PATIENT)
                              doctor_id INT NOT NULL,                 -- users.id (DOCTOR)
                              appointment_date_time DATETIME NOT NULL,
                              status VARCHAR(50) NOT NULL,
                              notes VARCHAR(1000) NULL,
                              created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                              updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- One cascade path to users: patient CASCADE. Doctor must be NO ACTION.
                              CONSTRAINT fk_appointment_patient FOREIGN KEY (patient_id)
                                  REFERENCES users(id) ON DELETE CASCADE,
                              CONSTRAINT fk_appointment_doctor  FOREIGN KEY (doctor_id)
                                  REFERENCES users(id) ON DELETE NO ACTION
);
