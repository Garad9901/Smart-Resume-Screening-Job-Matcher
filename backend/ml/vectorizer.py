from sklearn.feature_extraction.text import TfidfVectorizer

_vectorizer = TfidfVectorizer(max_features=5000, ngram_range=(1, 2))

def fit_transform(corpus: list):
    return _vectorizer.fit_transform(corpus)

def transform(texts: list):
    return _vectorizer.transform(texts)

def get_vectorizer():
    return _vectorizer
