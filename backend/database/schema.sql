-- Create database (run separately if needed)
-- CREATE DATABASE smart_blood_bank;

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('donor', 'hospital', 'admin')),
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE donors (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    blood_group VARCHAR(5) NOT NULL CHECK (blood_group IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
    city VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    date_of_birth DATE,
    weight DECIMAL(5,2),
    last_donation_date DATE,
    is_eligible BOOLEAN DEFAULT TRUE,
    health_score INTEGER DEFAULT 100,
    credits INTEGER DEFAULT 0,
    medical_history TEXT,
    referrer_id INTEGER REFERENCES donors(user_id) ON DELETE SET NULL
);

CREATE TABLE hospitals (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    address TEXT,
    city VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    registration_number VARCHAR(100)
);

CREATE TABLE blood_inventory (
    id SERIAL PRIMARY KEY,
    hospital_id INTEGER NOT NULL REFERENCES hospitals(user_id) ON DELETE CASCADE,
    blood_group VARCHAR(5) NOT NULL CHECK (blood_group IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
    units INTEGER NOT NULL DEFAULT 0 CHECK (units >= 0),
    last_updated TIMESTAMP DEFAULT NOW(),
    UNIQUE(hospital_id, blood_group)
);

CREATE TABLE requests (
    id SERIAL PRIMARY KEY,
    hospital_id INTEGER REFERENCES hospitals(user_id) ON DELETE CASCADE,
    donor_id INTEGER REFERENCES donors(user_id) ON DELETE CASCADE,
    blood_group VARCHAR(5) NOT NULL,
    units_needed INTEGER NOT NULL CHECK (units_needed > 0),
    urgency VARCHAR(20) NOT NULL CHECK (urgency IN ('normal', 'urgent', 'emergency')),
    patient_name VARCHAR(255),
    notes TEXT,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'fulfilled', 'cancelled')),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE donations (
    id SERIAL PRIMARY KEY,
    donor_id INTEGER NOT NULL REFERENCES donors(user_id) ON DELETE CASCADE,
    hospital_id INTEGER NOT NULL REFERENCES hospitals(user_id) ON DELETE CASCADE,
    donation_date DATE NOT NULL,
    units_donated INTEGER NOT NULL DEFAULT 1 CHECK (units_donated > 0),
    status VARCHAR(20) DEFAULT 'completed' CHECK (status IN ('completed', 'cancelled'))
);

CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    type VARCHAR(50),
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_donors_blood_group_city ON donors(blood_group, city);
CREATE INDEX idx_donors_last_donation ON donors(last_donation_date);
CREATE INDEX idx_requests_hospital_status ON requests(hospital_id, status);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);