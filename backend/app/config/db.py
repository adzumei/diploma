import os
import certifi
from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()

MONGO_URL = os.getenv("MONGO_URL")
MONGO_DB_NAME = os.getenv("MONGO_DB_NAME", "diploma_db")

client = MongoClient(
    MONGO_URL,
    tlsCAFile=certifi.where()
)

db = client[MONGO_DB_NAME]

users_collection = db["users"]
documents_collection = db["documents"]
extracted_data_collection = db["extracted_data"]
analysis_collection = db["analysis"]