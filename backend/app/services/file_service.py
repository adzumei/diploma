import os
from uuid import uuid4
from fastapi import UploadFile
import pdfplumber
from docx import Document


UPLOAD_FOLDER = "uploads"


def save_uploaded_file(file: UploadFile):
    os.makedirs(UPLOAD_FOLDER, exist_ok=True)

    unique_file_name = f"{uuid4()}_{file.filename}"
    file_path = os.path.join(UPLOAD_FOLDER, unique_file_name)

    with open(file_path, "wb") as buffer:
        buffer.write(file.file.read())

    return file_path


def extract_text_from_pdf(file_path: str):
    text = ""

    with pdfplumber.open(file_path) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"

    return text


def extract_text_from_docx(file_path: str):
    text = ""
    document = Document(file_path)

    for paragraph in document.paragraphs:
        if paragraph.text.strip():
            text += paragraph.text + "\n"

    return text


def extract_raw_text(file_path: str, file_type: str):
    if file_type == "pdf":
        return extract_text_from_pdf(file_path)

    if file_type == "docx":
        return extract_text_from_docx(file_path)

    return ""