DROP DATABASE IF EXISTS TaskManagement;
CREATE DATABASE TaskManagement;
USE TaskManagement;

-- Create User table
CREATE TABLE `User` (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(100) NOT NULL UNIQUE,
    `password` VARCHAR(255) NOT NULL,
    `name` VARCHAR(100)
);

-- Create Task table
CREATE TABLE `Task` (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    `description` TEXT,
    deadline DATE,
    `status` ENUM('TODO', 'IN_PROGRESS', 'DONE') DEFAULT 'TODO',
    urgent BOOLEAN DEFAULT FALSE,
    important BOOLEAN DEFAULT FALSE,
    user_id INT,
    FOREIGN KEY (user_id) REFERENCES `User`(id) ON DELETE SET NULL
);

-- Insert sample data
INSERT INTO `User` (email, `password`, `name`) VALUES
('admin@vti.com', '123456', 'Admin'),
('user@vti.com', '123456', 'User');

INSERT INTO `Task` (title, `description`, deadline, `status`, urgent, important, user_id) VALUES
('Học Spring Boot', 'Học về JPA và REST API', '2026-05-01', 'IN_PROGRESS', TRUE, TRUE, 1),
('Làm bài tập', 'Hoàn thành project Task Management', '2026-04-10', 'TODO', FALSE, TRUE, 2);
