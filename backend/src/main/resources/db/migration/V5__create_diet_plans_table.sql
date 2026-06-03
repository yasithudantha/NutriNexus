CREATE TABLE diet_plans (
                            id BIGINT AUTO_INCREMENT PRIMARY KEY,
                            patient_id INT NOT NULL,                -- users.id (PATIENT)
                            nutritionist_id INT NULL,               -- users.id (NUTRITIONIST)
                            medical_record_id BIGINT NULL,          -- medical_records.id

                            title VARCHAR(255) NOT NULL,
                            meal_plan TEXT NOT NULL,
                            goal VARCHAR(255) NOT NULL,
                            notes TEXT NULL,
                            type VARCHAR(100) NULL,                 -- vegetarian, keto, etc.

                            bmi FLOAT NULL,
                            bmr FLOAT NULL,

                            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                            updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Single cascade path to users via patient.
                            CONSTRAINT fk_dietplan_patient      FOREIGN KEY (patient_id)
                                REFERENCES users(id) ON DELETE CASCADE,
                            CONSTRAINT fk_dietplan_nutritionist FOREIGN KEY (nutritionist_id)
                                REFERENCES users(id) ON DELETE NO ACTION,

    -- NO ACTION to avoid a second cascade path: users -> medical_records (CASCADE)
    -- and users -> diet_plans (CASCADE).
                            CONSTRAINT fk_dietplan_medicalrecord FOREIGN KEY (medical_record_id)
                                REFERENCES medical_records(id) ON DELETE NO ACTION
);
