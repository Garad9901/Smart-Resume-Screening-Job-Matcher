"""
Optional: Train a classification model for resume-job relevance.
Uses TF-IDF + Logistic Regression / Neural Network.
Run standalone: python -m ml.train_model
"""
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report
import joblib
import os

MODEL_PATH = os.path.join(os.path.dirname(__file__), "trained_model.pkl")
VECTORIZER_PATH = os.path.join(os.path.dirname(__file__), "trained_vectorizer.pkl")

def train(data_path: str = None):
    """
    Train on labeled data CSV with columns: resume_text, job_text, label (1=match, 0=no match)
    If no data provided, generates synthetic training data for demonstration.
    """
    if data_path and os.path.exists(data_path):
        df = pd.read_csv(data_path)
    else:
        print("No training data found. Generating synthetic data...")
        df = generate_synthetic_data()

    df['combined'] = df['resume_text'] + " " + df['job_text']

    vectorizer = TfidfVectorizer(max_features=5000, ngram_range=(1, 2))
    X = vectorizer.fit_transform(df['combined'])
    y = df['label'].values

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    model = LogisticRegression(max_iter=1000, C=1.0)
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    print(f"Accuracy: {accuracy_score(y_test, y_pred):.4f}")
    print(classification_report(y_test, y_pred))

    joblib.dump(model, MODEL_PATH)
    joblib.dump(vectorizer, VECTORIZER_PATH)
    print(f"Model saved to {MODEL_PATH}")
    return model, vectorizer

def predict(resume_text: str, job_text: str) -> float:
    if not os.path.exists(MODEL_PATH):
        return -1.0
    model = joblib.load(MODEL_PATH)
    vectorizer = joblib.load(VECTORIZER_PATH)
    combined = resume_text + " " + job_text
    X = vectorizer.transform([combined])
    proba = model.predict_proba(X)[0]
    return float(proba[1]) if len(proba) > 1 else float(proba[0])

def generate_synthetic_data(n=500):
    np.random.seed(42)
    tech_skills = ["python", "java", "react", "node.js", "docker", "aws", "mysql", "tensorflow", "django", "flask"]
    rows = []
    for _ in range(n):
        k = np.random.randint(3, 7)
        resume_skills = np.random.choice(tech_skills, k, replace=False)
        job_skills = np.random.choice(tech_skills, k, replace=False)
        overlap = len(set(resume_skills) & set(job_skills))
        label = 1 if overlap >= k * 0.5 else 0
        resume_text = f"experienced in {' '.join(resume_skills)} with {np.random.randint(1,10)} years"
        job_text = f"looking for {' '.join(job_skills)} developer with {np.random.randint(1,8)} years experience"
        rows.append({"resume_text": resume_text, "job_text": job_text, "label": label})
    return pd.DataFrame(rows)

if __name__ == "__main__":
    train()
