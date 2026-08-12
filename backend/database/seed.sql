-- Seed file for Smart Blood Bank (optional)

-- Insert admin user (password: admin123)
INSERT INTO users (email, password, role, name) VALUES 
('admin@test.com', '$2b$10$cdIjgkAWj53O8IQxa1QZweB0NCfhem8e84TMop2EO6JxFlq8XrkOK', 'admin', 'Super Admin');

-- Insert a donor (password: donor123)
-- Replace hash below with your own generated hash for 'donor123'
INSERT INTO users (email, password, role, name) VALUES 
('donor@test.com', '$2b$10$your_hash_for_donor123_here', 'donor', 'Test Donor');

-- Insert donor details (user_id = 2 if first user was admin)
INSERT INTO donors (user_id, blood_group, city, phone, date_of_birth, weight, is_eligible, health_score, credits) 
VALUES (2, 'O+', 'Islamabad', '03001234567', '1990-01-01', 70, true, 100, 0);

-- Insert a hospital (password: hospital123)
INSERT INTO users (email, password, role, name) VALUES 
('hospital@test.com', '$2b$10$your_hash_for_hospital123_here', 'hospital', 'Test Hospital');

-- Insert hospital details (user_id = 3)
INSERT INTO hospitals (user_id, name, address, city, phone, registration_number) 
VALUES (3, 'Test Hospital', 'Main Street', 'Islamabad', '0511234567', 'HOSP-001');

-- Insert inventory for hospital (8 blood groups with 0 units)
INSERT INTO blood_inventory (hospital_id, blood_group, units) VALUES
(3, 'A+', 0), (3, 'A-', 0), (3, 'B+', 0), (3, 'B-', 0),
(3, 'AB+', 0), (3, 'AB-', 0), (3, 'O+', 0), (3, 'O-', 0);

-- Insert one sample request (optional)
INSERT INTO requests (hospital_id, blood_group, units_needed, urgency, patient_name, notes) 
VALUES (3, 'O+', 2, 'normal', 'John Doe', 'Sample request');