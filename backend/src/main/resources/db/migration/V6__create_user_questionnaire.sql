CREATE TABLE user_questionnaire (
                                    id BIGINT AUTO_INCREMENT PRIMARY KEY,
                                    user_id INT NOT NULL UNIQUE,
                                    name VARCHAR(100) NOT NULL,
                                    age INT NOT NULL,
                                    gender VARCHAR(20) NOT NULL,
                                    height_cm DECIMAL(5,2) NOT NULL,
                                    weight_kg DECIMAL(5,2) NOT NULL,
                                    chronic_conditions VARCHAR(255) NULL,
                                    smoking_drinking VARCHAR(100) NULL,
                                    diet_type VARCHAR(50) NOT NULL,
                                    goal VARCHAR(100) NOT NULL,
                                    target_weight DECIMAL(5,2) NULL,
                                    timeline VARCHAR(50) NOT NULL,
                                    wakeup_time TIME NULL,
                                    sleep_time TIME NULL,
                                    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                                    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

                                    CONSTRAINT fk_questionnaire_user FOREIGN KEY (user_id)
                                        REFERENCES users(id) ON DELETE CASCADE
);
