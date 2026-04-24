from datetime import datetime


def create_document_data(file_name: str, file_type: str, raw_text: str, user_id):
    return {
        "fileName": file_name,
        "fileType": file_type,
        "rawText": raw_text,
        "userId": user_id,
        "createdAt": datetime.utcnow()
    }