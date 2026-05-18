from datetime import datetime, timezone


def create_user_data(
    full_name: str,
    email: str,
    hashed_password: str | None = None,
    is_google_account: bool = False,
    is_email_verified: bool = False,
    picture: str | None = None,
    verification_code: str | None = None,
    verification_code_expires_at=None,
    reset_code: str | None = None,
    reset_code_expires_at=None,
):
    return {
        "fullName": full_name,
        "email": email,
        "hashedPassword": hashed_password,
        "role": "user",
        "isGoogleAccount": is_google_account,
        "isEmailVerified": is_email_verified,
        "picture": picture,
        "verificationCode": verification_code,
        "verificationCodeExpiresAt": verification_code_expires_at,
        "resetCode": reset_code,
        "resetCodeExpiresAt": reset_code_expires_at,
        "createdAt": datetime.now(timezone.utc),
    }