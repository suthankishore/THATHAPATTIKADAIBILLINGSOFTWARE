import os
from datetime import timedelta
from dotenv import load_dotenv

basedir = os.path.abspath(os.path.dirname(os.path.dirname(__file__)))
env_path = os.path.join(basedir, ".env")
if os.path.exists(env_path):
    load_dotenv(env_path)
load_dotenv()

class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "thatha-patti-kadai-secure-secret-key-2026")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "tpk-jwt-secure-signing-key-2026")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(days=7)
    
    # PostgreSQL connection string
    # e.g., postgresql://postgres:password@localhost:5432/thatha_patti_kadai
    SQLALCHEMY_DATABASE_URI = os.getenv(
        "DATABASE_URL",
        "postgresql://postgres:postgres@localhost:5432/thatha_patti_kadai"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {
        "pool_pre_ping": True,
        "pool_recycle": 300,
    }
    
    FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")
