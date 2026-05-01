CREATE DATABASE IF NOT EXISTS resume_matcher;
USE resume_matcher;

CREATE TABLE skills_master (
    id INT AUTO_INCREMENT PRIMARY KEY,
    skill_name VARCHAR(100) UNIQUE NOT NULL,
    category VARCHAR(50)
);

CREATE TABLE resumes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    email VARCHAR(200),
    phone VARCHAR(20),
    file_path VARCHAR(500),
    raw_text TEXT,
    parsed_skills JSON,
    education VARCHAR(500),
    experience_years FLOAT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email)
);

CREATE TABLE jobs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(300) NOT NULL,
    company VARCHAR(200),
    description TEXT NOT NULL,
    required_skills JSON,
    min_experience FLOAT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE match_results (
    id INT AUTO_INCREMENT PRIMARY KEY,
    resume_id INT NOT NULL,
    job_id INT NOT NULL,
    similarity_score FLOAT NOT NULL,
    matched_skills JSON,
    missing_skills JSON,
    suggestions JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE,
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
    UNIQUE KEY uk_resume_job (resume_id, job_id),
    INDEX idx_score (similarity_score DESC)
);

-- Seed skills
INSERT INTO skills_master (skill_name, category) VALUES
('python', 'programming'), ('java', 'programming'), ('javascript', 'programming'),
('react', 'frontend'), ('angular', 'frontend'), ('vue', 'frontend'),
('node.js', 'backend'), ('django', 'backend'), ('flask', 'backend'), ('fastapi', 'backend'), ('spring boot', 'backend'),
('mysql', 'database'), ('postgresql', 'database'), ('mongodb', 'database'), ('redis', 'database'),
('docker', 'devops'), ('kubernetes', 'devops'), ('aws', 'cloud'), ('azure', 'cloud'), ('gcp', 'cloud'),
('tensorflow', 'ml'), ('pytorch', 'ml'), ('scikit-learn', 'ml'), ('pandas', 'data'),
('numpy', 'data'), ('nlp', 'ml'), ('deep learning', 'ml'), ('machine learning', 'ml'),
('git', 'tools'), ('linux', 'tools'), ('rest api', 'backend'), ('graphql', 'backend'),
('html', 'frontend'), ('css', 'frontend'), ('typescript', 'programming'),
('c++', 'programming'), ('c#', 'programming'), ('go', 'programming'), ('rust', 'programming'),
('sql', 'database'), ('power bi', 'data'), ('tableau', 'data'), ('excel', 'tools'),
('agile', 'methodology'), ('scrum', 'methodology'), ('jira', 'tools'),
('communication', 'soft_skill'), ('leadership', 'soft_skill'), ('teamwork', 'soft_skill');
