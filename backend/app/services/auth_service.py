import os
from google.oauth2 import id_token
from google.auth.transport import requests


def verify_google_token(token: str):
    google_client_id = os.getenv("GOOGLE_CLIENT_ID")

    try:
        id_info = id_token.verify_oauth2_token(
            token,
            requests.Request(),
            google_client_id
        )

        return {
            "email": id_info.get("email"),
            "fullName": id_info.get("name"),
            "picture": id_info.get("picture")
        }
    except ValueError:
        return None