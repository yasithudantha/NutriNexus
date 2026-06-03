CREATE TABLE notifications (
                               id BIGINT AUTO_INCREMENT PRIMARY KEY,
                               message TEXT NOT NULL,

                               target_role VARCHAR(50) NULL,     -- PATIENT | DOCTOR | NUTRITIONIST | ADMIN
                               target_user_id INT NULL,          -- users.id

                               is_read BIT NOT NULL DEFAULT 0,
                               date_sent DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                               updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

                               CONSTRAINT fk_notification_user FOREIGN KEY (target_user_id)
                                   REFERENCES users(id) ON DELETE CASCADE
);
