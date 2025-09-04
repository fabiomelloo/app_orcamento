from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime
from bson import ObjectId


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Utility function to convert ObjectId to string
def serialize_id(obj):
    if isinstance(obj, dict):
        if "_id" in obj:
            obj["_id"] = str(obj["_id"])
        return obj
    return obj

# Define Models
class Company(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    name: str
    cnpj: str
    address: str
    phone: str
    whatsapp: str
    email: str
    logo: Optional[str] = None  # base64 encoded logo
    created_at: datetime = Field(default_factory=datetime.utcnow)

class CompanyCreate(BaseModel):
    name: str
    cnpj: str
    address: str
    phone: str
    whatsapp: str
    email: str
    logo: Optional[str] = None

class Client(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    name: str
    document: str  # CPF or CNPJ
    address: str
    phone: str
    email: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

class ClientCreate(BaseModel):
    name: str
    document: str
    address: str
    phone: str
    email: Optional[str] = None

class Service(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    name: str
    description: Optional[str] = None
    default_price: float
    type: str  # 'cacamba' or 'guincho'
    created_at: datetime = Field(default_factory=datetime.utcnow)

class ServiceCreate(BaseModel):
    name: str
    description: Optional[str] = None
    default_price: float
    type: str

class QuotationService(BaseModel):
    service_id: str
    service_name: str
    quantity: int
    unit_price: float
    total_price: float

class Quotation(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    quotation_number: str
    company_id: str
    client_id: str
    client_name: str
    services: List[QuotationService]
    subtotal: float
    validity_days: int = 7
    payment_method: str
    observations: Optional[str] = None
    status: str = "active"  # active, expired, accepted
    created_at: datetime = Field(default_factory=datetime.utcnow)

class QuotationCreate(BaseModel):
    company_id: str
    client_id: str
    services: List[QuotationService]
    validity_days: int = 7
    payment_method: str
    observations: Optional[str] = None

# Company Routes
@api_router.post("/companies", response_model=Company)
async def create_company(company: CompanyCreate):
    try:
        company_dict = company.dict()
        company_dict["created_at"] = datetime.utcnow()
        result = await db.companies.insert_one(company_dict)
        created_company = await db.companies.find_one({"_id": result.inserted_id})
        return serialize_id(created_company)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating company: {str(e)}")

@api_router.get("/companies", response_model=List[Company])
async def get_companies():
    try:
        companies = await db.companies.find().to_list(100)
        return [serialize_id(company) for company in companies]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching companies: {str(e)}")

@api_router.get("/companies/{company_id}", response_model=Company)
async def get_company(company_id: str):
    try:
        company = await db.companies.find_one({"_id": ObjectId(company_id)})
        if not company:
            raise HTTPException(status_code=404, detail="Company not found")
        return serialize_id(company)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching company: {str(e)}")

@api_router.put("/companies/{company_id}", response_model=Company)
async def update_company(company_id: str, company: CompanyCreate):
    try:
        company_dict = company.dict()
        await db.companies.update_one(
            {"_id": ObjectId(company_id)}, 
            {"$set": company_dict}
        )
        updated_company = await db.companies.find_one({"_id": ObjectId(company_id)})
        if not updated_company:
            raise HTTPException(status_code=404, detail="Company not found")
        return serialize_id(updated_company)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating company: {str(e)}")

# Client Routes
@api_router.post("/clients", response_model=Client)
async def create_client(client: ClientCreate):
    try:
        client_dict = client.dict()
        client_dict["created_at"] = datetime.utcnow()
        result = await db.clients.insert_one(client_dict)
        created_client = await db.clients.find_one({"_id": result.inserted_id})
        return serialize_id(created_client)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating client: {str(e)}")

@api_router.get("/clients", response_model=List[Client])
async def get_clients():
    try:
        clients = await db.clients.find().to_list(1000)
        return [serialize_id(client) for client in clients]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching clients: {str(e)}")

@api_router.get("/clients/{client_id}", response_model=Client)
async def get_client(client_id: str):
    try:
        client = await db.clients.find_one({"_id": ObjectId(client_id)})
        if not client:
            raise HTTPException(status_code=404, detail="Client not found")
        return serialize_id(client)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching client: {str(e)}")

@api_router.put("/clients/{client_id}", response_model=Client)
async def update_client(client_id: str, client: ClientCreate):
    try:
        client_dict = client.dict()
        await db.clients.update_one(
            {"_id": ObjectId(client_id)}, 
            {"$set": client_dict}
        )
        updated_client = await db.clients.find_one({"_id": ObjectId(client_id)})
        if not updated_client:
            raise HTTPException(status_code=404, detail="Client not found")
        return serialize_id(updated_client)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating client: {str(e)}")

@api_router.delete("/clients/{client_id}")
async def delete_client(client_id: str):
    try:
        result = await db.clients.delete_one({"_id": ObjectId(client_id)})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Client not found")
        return {"message": "Client deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting client: {str(e)}")

# Service Routes
@api_router.post("/services", response_model=Service)
async def create_service(service: ServiceCreate):
    try:
        service_dict = service.dict()
        service_dict["created_at"] = datetime.utcnow()
        result = await db.services.insert_one(service_dict)
        created_service = await db.services.find_one({"_id": result.inserted_id})
        return serialize_id(created_service)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating service: {str(e)}")

@api_router.get("/services", response_model=List[Service])
async def get_services():
    try:
        services = await db.services.find().to_list(1000)
        return [serialize_id(service) for service in services]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching services: {str(e)}")

@api_router.get("/services/{service_id}", response_model=Service)
async def get_service(service_id: str):
    try:
        service = await db.services.find_one({"_id": ObjectId(service_id)})
        if not service:
            raise HTTPException(status_code=404, detail="Service not found")
        return serialize_id(service)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching service: {str(e)}")

@api_router.put("/services/{service_id}", response_model=Service)
async def update_service(service_id: str, service: ServiceCreate):
    try:
        service_dict = service.dict()
        await db.services.update_one(
            {"_id": ObjectId(service_id)}, 
            {"$set": service_dict}
        )
        updated_service = await db.services.find_one({"_id": ObjectId(service_id)})
        if not updated_service:
            raise HTTPException(status_code=404, detail="Service not found")
        return serialize_id(updated_service)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating service: {str(e)}")

@api_router.delete("/services/{service_id}")
async def delete_service(service_id: str):
    try:
        result = await db.services.delete_one({"_id": ObjectId(service_id)})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Service not found")
        return {"message": "Service deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting service: {str(e)}")

# Quotation Routes
@api_router.post("/quotations", response_model=Quotation)
async def create_quotation(quotation: QuotationCreate):
    try:
        # Generate quotation number
        current_date = datetime.now()
        quotation_count = await db.quotations.count_documents({})
        quotation_number = f"ORC{current_date.strftime('%Y%m%d')}{quotation_count + 1:04d}"
        
        # Get client name
        client = await db.clients.find_one({"_id": ObjectId(quotation.client_id)})
        if not client:
            raise HTTPException(status_code=404, detail="Client not found")
        
        # Calculate subtotal
        subtotal = sum(service.total_price for service in quotation.services)
        
        quotation_dict = quotation.dict()
        quotation_dict.update({
            "quotation_number": quotation_number,
            "client_name": client["name"],
            "subtotal": subtotal,
            "status": "active",
            "created_at": datetime.utcnow()
        })
        
        result = await db.quotations.insert_one(quotation_dict)
        created_quotation = await db.quotations.find_one({"_id": result.inserted_id})
        return serialize_id(created_quotation)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating quotation: {str(e)}")

@api_router.get("/quotations", response_model=List[Quotation])
async def get_quotations():
    try:
        quotations = await db.quotations.find().sort("created_at", -1).to_list(1000)
        return [serialize_id(quotation) for quotation in quotations]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching quotations: {str(e)}")

@api_router.get("/quotations/{quotation_id}", response_model=Quotation)
async def get_quotation(quotation_id: str):
    try:
        quotation = await db.quotations.find_one({"_id": ObjectId(quotation_id)})
        if not quotation:
            raise HTTPException(status_code=404, detail="Quotation not found")
        return serialize_id(quotation)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching quotation: {str(e)}")

@api_router.get("/quotations/client/{client_id}", response_model=List[Quotation])
async def get_quotations_by_client(client_id: str):
    try:
        quotations = await db.quotations.find({"client_id": client_id}).sort("created_at", -1).to_list(1000)
        return [serialize_id(quotation) for quotation in quotations]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching client quotations: {str(e)}")

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()