import os
import random
from datetime import datetime, timedelta, timezone

from dotenv import load_dotenv
from google.auth.transport import requests
from google.oauth2 import id_token
from jose import jwt
from passlib.context import CryptContext

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "15"))
REFRESH_TOKEN_EXPIRE_DAYS = int(os.getenv("REFRESH_TOKEN_EXPIRE_DAYS", "7"))

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(user_id: str, email: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)

    payload = {
        "sub": user_id,
        "email": email,
        "type": "access",
        "exp": expire,
    }

    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def create_refresh_token(user_id: str, email: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)

    payload = {
        "sub": user_id,
        "email": email,
        "type": "refresh",
        "exp": expire,
    }

    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def create_verification_code() -> str:
    return str(random.randint(100000, 999999))


def create_verification_code_expiration():
    return datetime.now(timezone.utc) + timedelta(minutes=10)


def create_reset_code() -> str:
    return str(random.randint(100000, 999999))


def create_reset_code_expiration():
    return datetime.now(timezone.utc) + timedelta(minutes=10)


def verify_google_token(token: str):
    google_client_id = os.getenv("GOOGLE_CLIENT_ID")

    try:
        id_info = id_token.verify_oauth2_token(
            token,
            requests.Request(),
            google_client_id,
        )

        return {
            "email": id_info.get("email"),
            "fullName": id_info.get("name"),
            "picture": id_info.get("picture"),
        }

    except ValueError:
        return None