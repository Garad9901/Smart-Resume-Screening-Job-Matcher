import re
from typing import List
from fuzzywuzzy import fuzz

SKILL_DB = [
    "python", "java", "javascript", "typescript", "c++", "c#", "go", "rust", "ruby", "php", "swift", "kotlin",
    "react", "angular", "vue", "next.js", "svelte", "html", "css", "tailwind", "bootstrap", "jquery",
    "node.js", "express", "django", "flask", "fastapi", "spring boot", "laravel", "asp.net",
    "mysql", "postgresql", "mongodb", "redis", "sqlite", "oracle", "cassandra", "elasticsearch",
    "docker", "kubernetes", "jenkins", "terraform", "ansible", "ci/cd", "github actions",
    "aws", "azure", "gcp", "heroku", "vercel", "netlify",
    "tensorflow", "pytorch", "scikit-learn", "keras", "opencv", "nlp", "deep learning",
    "machine learning", "data science", "pandas", "numpy", "matplotlib", "seaborn", "power bi", "tableau",
    "git", "linux", "rest api", "graphql", "microservices", "websocket", "grpc",
    "sql", "nosql", "firebase", "supabase",
    "agile", "scrum", "jira", "confluence",
    "communication", "leadership", "teamwork", "problem solving", "critical thinking",
    "excel", "word", "powerpoint"
]

def preprocess_text(text: str) -> str:
    text = text.lower()
    text = re.sub(r'[^a-z0-9\s\+\#\.\/]', ' ', text)
    text = re.sub(r'\s+', ' ', text)
    return text.strip()

def extract_skills(text: str, threshold: int = 80) -> List[str]:
    cleaned = preprocess_text(text)
    found_skills = set()

    for skill in SKILL_DB:
        if skill in cleaned:
            found_skills.add(skill)
        elif len(skill) > 3:
            words = cleaned.split()
            for word in words:
                if fuzz.ratio(skill, word) >= threshold:
                    found_skills.add(skill)
                    break

    return sorted(list(found_skills))

def extract_skills_from_job(description: str) -> List[str]:
    return extract_skills(description, threshold=85)
