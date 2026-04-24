from datetime import datetime


def create_extracted_data(
    document_id,
    goals=None,
    tasks=None,
    indicators=None,
    deadlines=None,
    executors=None
):
    return {
        "documentId": document_id,
        "goals": goals or [],
        "tasks": tasks or [],
        "indicators": indicators or [],
        "deadlines": deadlines or [],
        "executors": executors or [],
        "createdAt": datetime.utcnow()
    }