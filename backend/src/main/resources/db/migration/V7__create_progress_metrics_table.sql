CREATE TABLE progress_metrics (
                                  id BIGINT AUTO_INCREMENT PRIMARY KEY,
                                  user_id INT NOT NULL,
                                  weight FLOAT NULL,
                                  blood_pressure VARCHAR(20) NULL,
                                  blood_sugar FLOAT NULL,
                                  date_recorded DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                                  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

                                  CONSTRAINT fk_progress_user FOREIGN KEY (user_id)
                                      REFERENCES users(id) ON DELETE CASCADE
);