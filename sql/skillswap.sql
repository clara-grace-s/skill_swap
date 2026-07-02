CREATE DATABASE skillswap;
USE skillswap;

CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    gender VARCHAR(20),
    date_of_birth DATE NOT NULL,
    age INT, -- Calculated by registration.js
    phone_number VARCHAR(15) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    qualification VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE mentors (
    mentor_id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(user_id),
    skill_id INT REFERENCES skills(skill_id),
    experience_years INT NOT NULL,
    target_audience VARCHAR(50), -- Beginner, Advanced, etc.
    syllabus_url VARCHAR(255),    -- Path to uploaded file
    max_participants INT,
    course_duration VARCHAR(50),
    hours_per_week INT,
    available_slots TEXT,        -- Store as string: 'Mon/Wed 6:00 PM'
    is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE swap_requests (
    request_id SERIAL PRIMARY KEY,
    student_id INT REFERENCES users(user_id),
    mentor_id INT REFERENCES mentors(mentor_id),
    status VARCHAR(20) DEFAULT 'pending', -- pending, accepted, completed
    request_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE skill_categories (
    category_id SERIAL PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL, -- e.g., 'Languages & Communication'
    icon_class VARCHAR(50)               -- e.g., 'fas fa-language'
);
CREATE TABLE skills (
    skill_id SERIAL PRIMARY KEY,
    category_id INT REFERENCES skill_categories(category_id) ON DELETE CASCADE,
    skill_name VARCHAR(100) NOT NULL -- e.g., 'Public Speaking'
);
-- First, define the Categories
INSERT INTO skill_categories (category_name) VALUES 
('Technology & Digital'),             -- ID 1
('Languages & Communication'),        -- ID 2
('Creative Arts & Music'),            -- ID 3
('Professional & Life Skills');       -- ID 4

-- Second, link the Skills to the specific Categories
INSERT INTO skills (category_id, skill_name) VALUES 
-- Under Languages & Communication (ID 2)
(2, 'Languages'),
(2, 'Public Speaking'),
(2, 'Basic Sign Language'),
(2, 'Content Writing'),
(2, 'Creative Writing'),

-- Under Technology & Digital (ID 1)
(1, 'Web Development'),
(1, 'Cybersecurity'),
(1, 'Artificial Intelligence'),
(1, 'Data Science'),

-- Under Professional & Life Skills (ID 4)
(4, 'Career Coaching'),
(4, 'Cooking'),
(4, 'Resume Building');

SELECT skill_name FROM skills 
JOIN skill_categories ON skills.category_id = skill_categories.category_id
WHERE category_name = 'Languages & Communication';

SELECT u.first_name, u.last_name, m.experience_years, m.target_audience
FROM mentors m
JOIN users u ON m.user_id = u.user_id
JOIN skills s ON m.skill_id = s.skill_id
WHERE s.skill_name = 'Web Development' AND m.is_active = TRUE;

drop database skillswap