from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(
    title="Sanchai API",
    version="1.0.0",
    description="Handwritten prescription reader and home medicine matcher backend"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class HealthResponse(BaseModel):
    status: str
    version: str
    service: str

@app.get("/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    return HealthResponse(
        status="healthy",
        version="1.0.0",
        service="sanchai-api"
    )

@app.get("/")
def root():
    return {"message": "Sanchai Rx Reader API is running."}
