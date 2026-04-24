from datetime import datetime


def create_analysis_data(
    document_id,
    criteria=None,
    total_score=0,
    final_decision=""
):
    return {
        "documentId": document_id,
        "criteria": criteria or [],
        "totalScore": total_score,
        "finalDecision": final_decision,
        "createdAt": datetime.utcnow()
    }