import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

from dotenv import load_dotenv

load_dotenv()

SMTP_HOST = os.getenv("SMTP_HOST")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD")


def send_email(recipient_email: str, subject: str, html_body: str):
    if not SMTP_HOST or not SMTP_USER or not SMTP_PASSWORD:
        print("SMTP настройки не заполнены. Письмо не отправлено.")
        print(f"To: {recipient_email}")
        print(f"Subject: {subject}")
        print(html_body)
        return

    message = MIMEMultipart()
    message["From"] = SMTP_USER
    message["To"] = recipient_email
    message["Subject"] = subject
    message.attach(MIMEText(html_body, "html"))

    with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
        server.starttls()
        server.login(SMTP_USER, SMTP_PASSWORD)
        server.sendmail(SMTP_USER, recipient_email, message.as_string())


def send_verification_code_email(recipient_email: str, code: str):
    subject = "Код подтверждения email"

    html_body = f"""
    <html>
      <body style="font-family: Arial, sans-serif; color: #1f3440;">
        <h2>Подтверждение email</h2>
        <p>Ваш код подтверждения:</p>
        <p style="font-size: 28px; font-weight: bold; letter-spacing: 4px;">
          {code}
        </p>
        <p>Код действует 10 минут.</p>
        <p>Если вы не регистрировались в системе, просто проигнорируйте это письмо.</p>
      </body>
    </html>
    """

    send_email(recipient_email, subject, html_body)


def send_reset_code_email(recipient_email: str, code: str):
    subject = "Код для сброса пароля"

    html_body = f"""
    <html>
      <body style="font-family: Arial, sans-serif; color: #1f3440;">
        <h2>Сброс пароля</h2>
        <p>Ваш код для сброса пароля:</p>
        <p style="font-size: 28px; font-weight: bold; letter-spacing: 4px;">
          {code}
        </p>
        <p>Код действует 10 минут.</p>
        <p>Если вы не запрашивали сброс пароля, просто проигнорируйте это письмо.</p>
      </body>
    </html>
    """

    send_email(recipient_email, subject, html_body)