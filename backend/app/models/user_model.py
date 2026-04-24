from datetime import datetime


def create_user_data(full_name: str, email: str, hashed_password: str):
    return {
        "fullName": full_name,
        "email": email,
        "hashedPassword": hashed_password,
        "role": "user",
        "resetToken": None,
        "resetTokenExpiresAt": None,
        "createdAt": datetime.utcnow()
    }