-- 1. Create Database
CREATE DATABASE IF NOT EXISTS TaskManagement;
USE TaskManagement;

-- 2. Create User Table
CREATE TABLE IF NOT EXISTS `User` (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255)
);

-- 3. Create Task Table
CREATE TABLE IF NOT EXISTS `Task` (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    deadline DATE,
    status ENUM('TODO', 'IN_PROGRESS', 'DONE') DEFAULT 'TODO',
    urgent BOOLEAN DEFAULT FALSE,
    important BOOLEAN DEFAULT FALSE,
    user_id INT,
    FOREIGN KEY (user_id) REFERENCES `User`(id) ON DELETE CASCADE
);

-- 4. Sample Users (password: pass123)
INSERT INTO `User` (email, password, name) VALUES 
('john.doe@vti.com', 'pass123', 'John Doe'),
('jane.smith@vti.com', 'pass123', 'Jane Smith'),
('mike.brown@vti.com', 'pass123', 'Mike Brown');

-- 5. Sample Tasks for John Doe (user_id = 1)
INSERT INTO `Task` (title, description, deadline, status, urgent, important, user_id) VALUES 
('Design UI Prototype', 'Create mobile-first dashboard', '2026-05-15', 'TODO', TRUE, TRUE, 1),
('Submit Expense Report', 'April team expenses', '2026-04-30', 'IN_PROGRESS', TRUE, FALSE, 1),
('Weekly Internal Sync', 'Review task progress', '2026-04-25', 'DONE', FALSE, TRUE, 1);

-- 6. Sample Tasks for Jane Smith (user_id = 2)
INSERT INTO `Task` (title, description, deadline, status, urgent, important, user_id) VALUES 
('Database Refactoring', 'Normalize tables', '2026-06-01', 'TODO', FALSE, TRUE, 2),
('Security Audit', 'Review JWT implementation', '2026-04-10', 'IN_PROGRESS', TRUE, TRUE, 2);
