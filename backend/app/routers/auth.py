from datetime import datetime
from fastapi import APIRouter, HTTPException, Depends

from app.config.db import users_collection
from app.models.user_model import create_user_data
from app.schemas.auth import (
    RegisterRequest,
    LoginRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
)
from app.services.auth_service import (
    hash_password,
    verify_password,
    create_access_token,
    create_reset_token,
    create_reset_token_expiration,
)
from app.dependencies.auth import get_current_user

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

    token = create_access_token(user_id=user_id, email=data.email.lower())

    return {
        "access_token": token,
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

    token = create_access_token(
        user_id=str(user["_id"]),
        email=user["email"]
    )

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": str(user["_id"]),
            "fullName": user["fullName"],
            "email": user["email"],
            "role": user["role"]
        }
    }


@router.post("/forgot-password")
def forgot_password(data: ForgotPasswordRequest):
    user = users_collection.find_one({"email": data.email.lower()})

    if not user:
        raise HTTPException(status_code=404, detail="Пользователь с таким email не найден")

    reset_token = create_reset_token()
    reset_token_expires_at = create_reset_token_expiration()

    users_collection.update_one(
        {"_id": user["_id"]},
        {
            "$set": {
                "resetToken": reset_token,
                "resetTokenExpiresAt": reset_token_expires_at
            }
        }
    )

    return {
        "message": "Токен для сброса пароля создан",
        "resetToken": reset_token
    }


@router.post("/reset-password")
def reset_password(data: ResetPasswordRequest):
    user = users_collection.find_one({"resetToken": data.token})

    if not user:
        raise HTTPException(status_code=400, detail="Недействительный токен сброса")

    expires_at = user.get("resetTokenExpiresAt")

    if not expires_at or expires_at < datetime.utcnow():
        raise HTTPException(status_code=400, detail="Срок действия токена истек")

    new_hashed_password = hash_password(data.newPassword)

    users_collection.update_one(
        {"_id": user["_id"]},
        {
            "$set": {
                "hashedPassword": new_hashed_password,
                "resetToken": None,
                "resetTokenExpiresAt": None
            }
        }
    )

    return {"message": "Пароль успешно обновлен"}


@router.get("/me")
def get_me(current_user=Depends(get_current_user)):
    return {
        "id": str(current_user["_id"]),
        "fullName": current_user["fullName"],
        "email": current_user["email"],
        "role": current_user["role"]
    }