import logging
import time
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from database import engine, Base
from routers import resume, job, match
from config import ALLOWED_ORIGINS, LOG_LEVEL, ENV

logging.basicConfig(
    level=getattr(logging, LOG_LEVEL),
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S"
)
logger = logging.getLogger("resume_matcher")

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting Smart Resume Matcher API...")
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables verified")
    yield
    logger.info("Shutting down API...")

app = FastAPI(
    title="Smart Resume Screening & Job Matcher",
    version="1.0.0",
    description="AI-powered recruitment system with NLP-based resume matching",
    lifespan=lifespan,
    docs_url="/docs" if ENV != "production" else None,
    redoc_url="/redoc" if ENV != "production" else None,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.middleware("http")
async def log_requests(request: Request, call_next):
    start = time.time()
    response = await call_next(request)
    duration = round((time.time() - start) * 1000, 2)
    logger.info(f"{request.method} {request.url.path} → {response.status_code} ({duration}ms)")
    return response

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled error on {request.method} {request.url.path}: {exc}", exc_info=True)
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})

app.include_router(resume.router)
app.include_router(job.router)
app.include_router(match.router)

@app.get("/")
def root():
    return {"status": "running", "project": "Smart Resume Screening & Job Matcher", "env": ENV}

@app.get("/health")
def health():
    return {"status": "healthy"}
