from typing import List, Dict

def generate_suggestions(missing_skills: List[str], experience_gap: float) -> List[str]:
    suggestions = []

    if missing_skills:
        top_missing = missing_skills[:5]
        suggestions.append(f"Add these skills to your resume: {', '.join(top_missing)}")

        for skill in top_missing:
            suggestions.append(f"Consider getting certified in {skill}")

    if experience_gap > 0:
        suggestions.append(f"You need {experience_gap:.0f} more year(s) of experience for this role")
        suggestions.append("Highlight internships, freelance work, or projects to bridge the experience gap")

    if not missing_skills and experience_gap <= 0:
        suggestions.append("Your profile is a strong match! Tailor your resume summary to this specific role")

    suggestions.append("Use action verbs and quantify achievements in your resume")
    suggestions.append("Ensure your resume is ATS-friendly with standard section headings")

    return suggestions

def categorize_skills(matched: List[str], missing: List[str]) -> Dict:
    categories = {
        "programming": [], "frontend": [], "backend": [], "database": [],
        "devops": [], "cloud": [], "ml": [], "data": [], "tools": [],
        "soft_skill": [], "other": []
    }

    category_map = {
        "python": "programming", "java": "programming", "javascript": "programming",
        "typescript": "programming", "c++": "programming", "c#": "programming",
        "react": "frontend", "angular": "frontend", "vue": "frontend", "html": "frontend", "css": "frontend",
        "node.js": "backend", "django": "backend", "flask": "backend", "fastapi": "backend", "spring boot": "backend",
        "mysql": "database", "postgresql": "database", "mongodb": "database", "redis": "database", "sql": "database",
        "docker": "devops", "kubernetes": "devops", "jenkins": "devops",
        "aws": "cloud", "azure": "cloud", "gcp": "cloud",
        "tensorflow": "ml", "pytorch": "ml", "scikit-learn": "ml", "machine learning": "ml", "deep learning": "ml",
        "pandas": "data", "numpy": "data", "power bi": "data", "tableau": "data",
        "git": "tools", "linux": "tools", "jira": "tools",
        "communication": "soft_skill", "leadership": "soft_skill", "teamwork": "soft_skill",
    }

    result = {"matched": {}, "missing": {}}
    for skill in matched:
        cat = category_map.get(skill, "other")
        result["matched"].setdefault(cat, []).append(skill)
    for skill in missing:
        cat = category_map.get(skill, "other")
        result["missing"].setdefault(cat, []).append(skill)

    return result
