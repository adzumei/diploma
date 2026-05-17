from bson import ObjectId
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
import os
from dotenv import load_dotenv

from app.config.db import users_collection

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM")

security = HTTPBearer()


def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])

        token_type = payload.get("type")
        if token_type != "access":
            raise HTTPException(status_code=401, detail="Недействительный тип токена")

        user_id = payload.get("sub")

        if not user_id:
            raise HTTPException(status_code=401, detail="Недействительный токен")

        user = users_collection.find_one({"_id": ObjectId(user_id)})

        if not user:
            raise HTTPException(status_code=401, detail="Пользователь не найден")

        return user

    except JWTError:
        raise HTTPException(status_code=401, detail="Ошибка авторизации")