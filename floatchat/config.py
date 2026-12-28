"""Configuration and paths for FloatChat."""

import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "real_argo_data"
DOCS_DIR = DATA_DIR / "documentation" / "processed"
PROFILES_DIR = DATA_DIR / "profiles" / "processed"
NETCDF_DIR = DATA_DIR / "profiles" / "netcdf"
CHROMA_DIR = BASE_DIR / "chroma_db"
SQLITE_PATH = str(BASE_DIR / "floatchat.db")

GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY", "")
EMBEDDING_MODEL = "all-MiniLM-L6-v2"
LLM_MODEL = "gemini-2.0-flash"
CHROMA_COLLECTION = "argo_profiles"
