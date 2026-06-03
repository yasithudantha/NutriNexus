CREATE TABLE registrations (
                               id BIGINT AUTO_INCREMENT PRIMARY KEY,
                               professional_id INT NOT NULL,                  -- users.id (DOCTOR/NUTRITIONIST)
                               status VARCHAR(20) NOT NULL DEFAULT 'PENDING', -- PENDING | APPROVED | REJECTED
                               created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                               updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

                               CONSTRAINT fk_registration_user FOREIGN KEY (professional_id)
                                   REFERENCES users(id) ON DELETE CASCADE
);