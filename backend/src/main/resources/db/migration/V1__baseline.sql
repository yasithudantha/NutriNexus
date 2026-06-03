CREATE TABLE app_baseline (
                              id INT AUTO_INCREMENT PRIMARY KEY,
                              note VARCHAR(200) NOT NULL,
                              created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO app_baseline(note) VALUES ('Baseline applied successfully');
