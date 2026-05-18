import os
from datetime import datetime

from bson import ObjectId
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException
from jose import JWTError, jwt

from app.config.db import users_collection
from app.dependencies.auth import get_current_user
from app.models.user_model import create_user_data
from app.schemas.auth import (
    ForgotPasswordRequest,
    GoogleAuthRequest,
    LoginRequest,
    RefreshTokenRequest,
    RegisterRequest,
    ResendVerificationCodeRequest,
    ResetPasswordRequest,
    VerifyEmailRequest,
    VerifyResetCodeRequest,
)
from app.services.auth_service import (
    create_access_token,
    create_refresh_token,
    create_reset_code,
    create_reset_code_expiration,
    create_verification_code,
    create_verification_code_expiration,
    hash_password,
    verify_google_token,
    verify_password,
)
from app.services.email_service import (
    send_reset_code_email,
    send_verification_code_email,
)

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM")

router = APIRouter(prefix="/auth", tags=["auth"])


def get_naive_current_time():
    return datetime.utcnow()


@router.post("/register")
def register_user(data: RegisterRequest):
    existing_user = users_collection.find_one({"email": data.email.lower()})

    if existing_user:
        raise HTTPException(status_code=400, detail="Пользователь с таким email уже существует")

    hashed_password = hash_password(data.password)

    verification_code = create_verification_code()
    verification_code_expires_at = create_verification_code_expiration().replace(tzinfo=None)

    user_data = create_user_data(
        full_name=data.fullName,
        email=data.email.lower(),
        hashed_password=hashed_password,
        is_google_account=False,
        is_email_verified=False,
        verification_code=verification_code,
        verification_code_expires_at=verification_code_expires_at,
    )

    users_collection.insert_one(user_data)

    send_verification_code_email(
        recipient_email=data.email.lower(),
        code=verification_code,
    )

    return {
        "message": "Пользователь зарегистрирован. Код подтверждения отправлен на email.",
        "email": data.email.lower(),
    }


@router.post("/verify-email")
def verify_email(data: VerifyEmailRequest):
    user = users_collection.find_one({"email": data.email.lower()})

    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")

    if user.get("isEmailVerified"):
        raise HTTPException(status_code=400, detail="Email уже подтвержден")

    if user.get("verificationCode") != data.code:
        raise HTTPException(status_code=400, detail="Неверный код подтверждения")

    expires_at = user.get("verificationCodeExpiresAt")
    current_time = get_naive_current_time()

    if not expires_at or expires_at < current_time:
        raise HTTPException(status_code=400, detail="Срок действия кода истек")

    users_collection.update_one(
        {"_id": user["_id"]},
        {
            "$set": {
                "isEmailVerified": True,
                "verificationCode": None,
                "verificationCodeExpiresAt": None,
            }
        },
    )

    access_token = create_access_token(
        user_id=str(user["_id"]),
        email=user["email"],
    )

    refresh_token = create_refresh_token(
        user_id=str(user["_id"]),
        email=user["email"],
    )

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": {
            "id": str(user["_id"]),
            "fullName": user["fullName"],
            "email": user["email"],
            "role": user["role"],
        },
    }


@router.post("/resend-verification-code")
def resend_verification_code(data: ResendVerificationCodeRequest):
    user = users_collection.find_one({"email": data.email.lower()})

    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")

    if user.get("isEmailVerified"):
        raise HTTPException(status_code=400, detail="Email уже подтвержден")

    verification_code = create_verification_code()
    verification_code_expires_at = create_verification_code_expiration().replace(tzinfo=None)

    users_collection.update_one(
        {"_id": user["_id"]},
        {
            "$set": {
                "verificationCode": verification_code,
                "verificationCodeExpiresAt": verification_code_expires_at,
            }
        },
    )

    send_verification_code_email(
        recipient_email=user["email"],
        code=verification_code,
    )

    return {"message": "Новый код подтверждения отправлен на email"}


@router.post("/login")
def login_user(data: LoginRequest):
    user = users_collection.find_one({"email": data.email.lower()})

    if not user:
        raise HTTPException(status_code=400, detail="Неверный email или пароль")

    if user.get("isGoogleAccount") and not user.get("hashedPassword"):
        raise HTTPException(
            status_code=400,
            detail="Этот аккаунт создан через Google. Войдите через Google.",
        )

    if not user.get("isEmailVerified"):
        raise HTTPException(
            status_code=403,
            detail="Email не подтвержден. Подтвердите email перед входом.",
        )

    if not verify_password(data.password, user["hashedPassword"]):
        raise HTTPException(status_code=400, detail="Неверный email или пароль")

    access_token = create_access_token(
        user_id=str(user["_id"]),
        email=user["email"],
    )

    refresh_token = create_refresh_token(
        user_id=str(user["_id"]),
        email=user["email"],
    )

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": {
            "id": str(user["_id"]),
            "fullName": user["fullName"],
            "email": user["email"],
            "role": user["role"],
        },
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
            email=user["email"],
        )

        return {
            "access_token": new_access_token,
            "token_type": "bearer",
        }

    except JWTError:
        raise HTTPException(status_code=401, detail="Refresh token истек или недействителен")


@router.post("/google")
def google_auth(data: GoogleAuthRequest):
    google_user = verify_google_token(data.credential)

    if not google_user:
        raise HTTPException(status_code=400, detail="Недействительный Google token")

    email = google_user["email"].lower()
    full_name = google_user["fullName"] or email

    user = users_collection.find_one({"email": email})

    if not user:
        user_data = create_user_data(
            full_name=full_name,
            email=email,
            hashed_password=None,
            is_google_account=True,
            is_email_verified=True,
            picture=google_user.get("picture"),
        )

        result = users_collection.insert_one(user_data)

        user = {
            "_id": result.inserted_id,
            "fullName": full_name,
            "email": email,
            "role": "user",
            "isGoogleAccount": True,
            "isEmailVerified": True,
            "picture": google_user.get("picture"),
        }
    else:
        users_collection.update_one(
            {"_id": user["_id"]},
            {
                "$set": {
                    "isEmailVerified": True,
                    "isGoogleAccount": True,
                    "picture": google_user.get("picture"),
                }
            },
        )

    access_token = create_access_token(
        user_id=str(user["_id"]),
        email=user["email"],
    )

    refresh_token = create_refresh_token(
        user_id=str(user["_id"]),
        email=user["email"],
    )

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": {
            "id": str(user["_id"]),
            "fullName": user["fullName"],
            "email": user["email"],
            "role": user["role"],
        },
    }


@router.post("/forgot-password")
def forgot_password(data: ForgotPasswordRequest):
    user = users_collection.find_one({"email": data.email.lower()})

    if not user:
        raise HTTPException(status_code=404, detail="Пользователь с таким email не найден")

    if user.get("isGoogleAccount") and not user.get("hashedPassword"):
        raise HTTPException(
            status_code=400,
            detail="Этот аккаунт создан через Google. Используйте вход через Google.",
        )

    reset_code = create_reset_code()
    reset_code_expires_at = create_reset_code_expiration().replace(tzinfo=None)

    users_collection.update_one(
        {"_id": user["_id"]},
        {
            "$set": {
                "resetCode": reset_code,
                "resetCodeExpiresAt": reset_code_expires_at,
            }
        },
    )

    send_reset_code_email(
        recipient_email=user["email"],
        code=reset_code,
    )

    return {
        "message": "Код для сброса пароля отправлен на email",
        "email": user["email"],
    }


@router.post("/verify-reset-code")
def verify_reset_code(data: VerifyResetCodeRequest):
    user = users_collection.find_one({"email": data.email.lower()})

    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")

    if user.get("resetCode") != data.code:
        raise HTTPException(status_code=400, detail="Неверный код подтверждения")

    expires_at = user.get("resetCodeExpiresAt")
    current_time = get_naive_current_time()

    if not expires_at or expires_at < current_time:
        raise HTTPException(status_code=400, detail="Срок действия кода истек")

    return {
        "message": "Код подтвержден",
        "email": user["email"],
    }


@router.post("/reset-password")
def reset_password(data: ResetPasswordRequest):
    user = users_collection.find_one({"email": data.email.lower()})

    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")

    if user.get("resetCode") != data.code:
        raise HTTPException(status_code=400, detail="Неверный код подтверждения")

    expires_at = user.get("resetCodeExpiresAt")
    current_time = get_naive_current_time()

    if not expires_at or expires_at < current_time:
        raise HTTPException(status_code=400, detail="Срок действия кода истек")

    new_hashed_password = hash_password(data.newPassword)

    users_collection.update_one(
        {"_id": user["_id"]},
        {
            "$set": {
                "hashedPassword": new_hashed_password,
                "resetCode": None,
                "resetCodeExpiresAt": None,
                "isEmailVerified": True,
            }
        },
    )

    return {"message": "Пароль успешно обновлен"}


@router.get("/me")
def get_me(current_user=Depends(get_current_user)):
    return {
        "id": str(current_user["_id"]),
        "fullName": current_user["fullName"],
        "email": current_user["email"],
        "role": current_user["role"],
    }