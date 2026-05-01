# Smart Resume Screening & Job Matcher

AI-powered recruitment system using NLP and Machine Learning.

## Tech Stack
- **Frontend**: React.js (Vite)
- **Backend**: FastAPI (Python)
- **Database**: MySQL
- **ML/NLP**: Scikit-learn, TF-IDF, NLTK, FuzzyWuzzy

## Quick Start

### 1. Database Setup
```sql
mysql -u root -p < database/schema.sql
```

### 2. Backend
```bash
cd backend
pip install -r requirements.txt
# Edit .env with your MySQL credentials
uvicorn main:app --reload --port 8000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```

### 4. Optional: Train ML Model
```bash
cd backend
python -m ml.train_model
```

## API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/resumes/upload` | Upload & parse resume |
| GET | `/api/resumes/` | List resumes |
| POST | `/api/jobs/` | Create job |
| GET | `/api/jobs/` | List jobs |
| POST | `/api/match/resume-job` | Match resume to job |
| POST | `/api/match/bulk` | Bulk match |
| GET | `/api/match/rankings/{job_id}` | Ranked candidates |
| GET | `/api/match/gap-analysis/{match_id}` | Gap details |
| GET | `/api/match/dashboard/stats` | Dashboard stats |

## Features
- Resume Upload (PDF/DOCX/TXT)
- NLP-based Skill Extraction
- TF-IDF + Cosine Similarity Matching
- Candidate Ranking
- Skill Gap Analysis
- Resume Improvement Suggestions
- Recruiter Dashboard with Analytics
