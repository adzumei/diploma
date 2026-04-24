import os


def get_file_type(file_name: str):
    extension = os.path.splitext(file_name)[1].lower()

    if extension == ".pdf":
        return "pdf"
    if extension == ".docx":
        return "docx"

    return "unknown"