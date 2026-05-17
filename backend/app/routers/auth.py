from bson import ObjectId
from fastapi import APIRouter, HTTPException, Depends
from jose import JWTError, jwt
import os
from dotenv import load_dotenv

from app.config.db import users_collection
from app.models.user_model import create_user_data
from app.schemas.auth import RegisterRequest, LoginRequest, RefreshTokenRequest
from app.services.auth_service import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
)
from app.dependencies.auth import get_current_user

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM")

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register")
def register_user(data: RegisterRequest):
    existing_user = users_collection.find_one({"email": data.email.lower()})

    if existing_user:
        raise HTTPException(status_code=400, detail="Пользователь с таким email уже существует")

    hashed_password = hash_password(data.password)

    user_data = create_user_data(
        full_name=data.fullName,
        email=data.email.lower(),
        hashed_password=hashed_password
    )

    result = users_collection.insert_one(user_data)
    user_id = str(result.inserted_id)

    access_token = create_access_token(user_id=user_id, email=data.email.lower())
    refresh_token = create_refresh_token(user_id=user_id, email=data.email.lower())

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": {
            "id": user_id,
            "fullName": data.fullName,
            "email": data.email.lower(),
            "role": "user"
        }
    }


@router.post("/login")
def login_user(data: LoginRequest):
    user = users_collection.find_one({"email": data.email.lower()})

    if not user:
        raise HTTPException(status_code=400, detail="Неверный email или пароль")

    if not verify_password(data.password, user["hashedPassword"]):
        raise HTTPException(status_code=400, detail="Неверный email или пароль")

    access_token = create_access_token(
        user_id=str(user["_id"]),
        email=user["email"]
    )

    refresh_token = create_refresh_token(
        user_id=str(user["_id"]),
        email=user["email"]
    )

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": {
            "id": str(user["_id"]),
            "fullName": user["fullName"],
            "email": user["email"],
            "role": user["role"]
        }
    }


@router.post("/refresh")
def refresh_access_token(data: RefreshTokenRequest):
    try:
        payload = jwt.decode(data.refreshToken, SECRET_KEY, algorithms=[ALGORITHM])

        token_type = payload.get("type")

        if token_type != "refresh":
            raise HTTPException(status_code=401, detail="Недействительный тип токена")

        user_id = payload.get("sub")
        email = payload.get("email")

        if not user_id or not email:
            raise HTTPException(status_code=401, detail="Недействительный refresh token")

        user = users_collection.find_one({"_id": ObjectId(user_id)})

        if not user:
            raise HTTPException(status_code=401, detail="Пользователь не найден")

        new_access_token = create_access_token(
            user_id=str(user["_id"]),
            email=user["email"]
        )

        return {
            "access_token": new_access_token,
            "token_type": "bearer"
        }

    except JWTError:
        raise HTTPException(status_code=401, detail="Refresh token истек или недействителен")


@router.get("/me")
def get_me(current_user=Depends(get_current_user)):
    return {
        "id": str(current_user["_id"]),
        "fullName": current_user["fullName"],
        "email": current_user["email"],
        "role": current_user["role"]
    }