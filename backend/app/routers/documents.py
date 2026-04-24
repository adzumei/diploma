from bson import ObjectId
from fastapi import APIRouter, File, HTTPException, UploadFile, Depends

from app.config.db import (
    documents_collection,
    extracted_data_collection,
    analysis_collection
)
from app.models.document_model import create_document_data
from app.models.extracted_data_model import create_extracted_data
from app.models.analysis_model import create_analysis_data
from app.services.file_service import save_uploaded_file, extract_raw_text
from app.utils.helpers import get_file_type
from app.nlp.extractor import extract_document_structure
from app.services.analysis_service import analyze_document
from app.dependencies.auth import get_current_user

router = APIRouter(prefix="/documents", tags=["documents"])


@router.post("/upload")
def upload_document(
    file: UploadFile = File(...),
    current_user=Depends(get_current_user)
):
    if not file.filename:
        raise HTTPException(status_code=400, detail="Файл не выбран")

    file_type = get_file_type(file.filename)

    if file_type not in ["pdf", "docx"]:
        raise HTTPException(status_code=400, detail="Поддерживаются только PDF и DOCX")

    file_path = save_uploaded_file(file)
    raw_text = extract_raw_text(file_path, file_type)

    document_data = create_document_data(
        file_name=file.filename,
        file_type=file_type,
        raw_text=raw_text,
        user_id=current_user["_id"]
    )

    document_result = documents_collection.insert_one(document_data)
    document_id = document_result.inserted_id

    extracted_structure = extract_document_structure(raw_text)

    extracted_data = create_extracted_data(
        document_id=document_id,
        goals=extracted_structure["goals"],
        tasks=extracted_structure["tasks"],
        indicators=extracted_structure["indicators"],
        deadlines=extracted_structure["deadlines"],
        executors=extracted_structure["executors"]
    )

    analysis_result = analyze_document(raw_text, extracted_structure)

    analysis_data = create_analysis_data(
        document_id=document_id,
        criteria=analysis_result["criteria"],
        total_score=analysis_result["totalScore"],
        final_decision=analysis_result["finalDecision"]
    )

    extracted_data_collection.insert_one(extracted_data)
    analysis_collection.insert_one(analysis_data)

    return {
        "message": "Документ успешно загружен, обработан и проанализирован",
        "documentId": str(document_id),
        "fileName": file.filename,
        "fileType": file_type,
        "extractedData": {
            "goalsCount": len(extracted_structure["goals"]),
            "tasksCount": len(extracted_structure["tasks"]),
            "indicatorsCount": len(extracted_structure["indicators"]),
            "deadlinesCount": len(extracted_structure["deadlines"]),
            "executorsCount": len(extracted_structure["executors"]),
        },
        "analysis": {
            "totalScore": analysis_result["totalScore"],
            "finalDecision": analysis_result["finalDecision"]
        }
    }


@router.get("/with-analysis/list")
def get_documents_with_analysis(current_user=Depends(get_current_user)):
    documents = []

    for document in documents_collection.find({"userId": current_user["_id"]}).sort("createdAt", -1):
        analysis_data = analysis_collection.find_one({"documentId": document["_id"]})

        documents.append({
            "id": str(document["_id"]),
            "fileName": document["fileName"],
            "fileType": document["fileType"],
            "createdAt": document["createdAt"],
            "totalScore": analysis_data["totalScore"] if analysis_data else 0,
            "finalDecision": analysis_data["finalDecision"] if analysis_data else ""
        })

    return documents


@router.get("/")
def get_documents(current_user=Depends(get_current_user)):
    documents = []

    for document in documents_collection.find({"userId": current_user["_id"]}):
        documents.append({
            "id": str(document["_id"]),
            "fileName": document["fileName"],
            "fileType": document["fileType"],
            "createdAt": document["createdAt"]
        })

    return documents


@router.get("/{document_id}")
def get_document_by_id(document_id: str, current_user=Depends(get_current_user)):
    document = documents_collection.find_one({
        "_id": ObjectId(document_id),
        "userId": current_user["_id"]
    })

    if not document:
        raise HTTPException(status_code=404, detail="Документ не найден")

    extracted_data = extracted_data_collection.find_one({"documentId": document["_id"]})
    analysis_data = analysis_collection.find_one({"documentId": document["_id"]})

    return {
        "document": {
            "id": str(document["_id"]),
            "fileName": document["fileName"],
            "fileType": document["fileType"],
            "rawText": document["rawText"],
            "createdAt": document["createdAt"]
        },
        "extractedData": {
            "goals": extracted_data["goals"] if extracted_data else [],
            "tasks": extracted_data["tasks"] if extracted_data else [],
            "indicators": extracted_data["indicators"] if extracted_data else [],
            "deadlines": extracted_data["deadlines"] if extracted_data else [],
            "executors": extracted_data["executors"] if extracted_data else [],
        },
        "analysis": {
            "criteria": analysis_data["criteria"] if analysis_data else [],
            "totalScore": analysis_data["totalScore"] if analysis_data else 0,
            "finalDecision": analysis_data["finalDecision"] if analysis_data else ""
        }
    }

@router.delete("/{document_id}")
def delete_document(document_id: str, current_user=Depends(get_current_user)):
    document = documents_collection.find_one({
        "_id": ObjectId(document_id),
        "userId": current_user["_id"]
    })

    if not document:
        raise HTTPException(status_code=404, detail="Документ не найден")

    documents_collection.delete_one({"_id": document["_id"]})
    extracted_data_collection.delete_one({"documentId": document["_id"]})
    analysis_collection.delete_one({"documentId": document["_id"]})

    return {"message": "Документ успешно удален"}