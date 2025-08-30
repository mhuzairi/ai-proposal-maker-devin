from fastapi import FastAPI, Depends, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
import os
import shutil
from datetime import datetime

from .database import get_db, create_tables, User, UploadedDoc, CustomerProfile, Proposal, VisualElement, CollaborationActivity
from .schemas import (
    UserCreate, User as UserSchema,
    UploadedDocCreate, UploadedDoc as UploadedDocSchema,
    CustomerProfileCreate, CustomerProfile as CustomerProfileSchema,
    ProposalCreate, ProposalUpdate, Proposal as ProposalSchema,
    VisualElementCreate, VisualElement as VisualElementSchema,
    CollaborationActivityCreate, CollaborationActivity as CollaborationActivitySchema,
    DocumentAnalysisRequest, DocumentAnalysisResponse,
    ProposalGenerationRequest, ProposalGenerationResponse
)
from .services import OpenAIService, DocumentProcessingService, VisualizationService

app = FastAPI(title="AI-Powered Proposal Maker", version="1.0.0")

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

openai_service = OpenAIService()
doc_service = DocumentProcessingService()
viz_service = VisualizationService()

@app.on_event("startup")
async def startup_event():
    create_tables()
    os.makedirs("uploads", exist_ok=True)

@app.get("/healthz")
async def healthz():
    return {"status": "ok"}

@app.post("/api/users/", response_model=UserSchema)
async def create_user(user: UserCreate, db: Session = Depends(get_db)):
    db_user = User(email=user.email, name=user.name)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@app.get("/api/users/{user_id}", response_model=UserSchema)
async def get_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@app.post("/api/documents/upload")
async def upload_document(file: UploadFile = File(...), user_id: int = 1, db: Session = Depends(get_db)):
    file_path = f"uploads/{file.filename}"
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    file_extension = file.filename.split('.')[-1] if '.' in file.filename else 'txt'
    text_content = doc_service.extract_text_from_file(file_path, file_extension)
    
    analysis_result = await openai_service.analyze_document(text_content, file_extension)
    
    db_doc = UploadedDoc(
        user_id=user_id,
        file_path=file_path,
        extracted_requirements=analysis_result.get("extracted_requirements", "")
    )
    db.add(db_doc)
    db.commit()
    db.refresh(db_doc)
    
    return {
        "document_id": db_doc.id,
        "analysis": analysis_result,
        "message": "Document uploaded and analyzed successfully"
    }

@app.get("/api/documents/", response_model=List[UploadedDocSchema])
async def get_documents(user_id: int = 1, db: Session = Depends(get_db)):
    documents = db.query(UploadedDoc).filter(UploadedDoc.user_id == user_id).all()
    return documents

@app.post("/api/customers/", response_model=CustomerProfileSchema)
async def create_customer_profile(profile: CustomerProfileCreate, db: Session = Depends(get_db)):
    db_profile = CustomerProfile(
        user_id=profile.user_id,
        profile_data=profile.profile_data
    )
    db.add(db_profile)
    db.commit()
    db.refresh(db_profile)
    return db_profile

@app.get("/api/customers/", response_model=List[CustomerProfileSchema])
async def get_customer_profiles(user_id: int = 1, db: Session = Depends(get_db)):
    profiles = db.query(CustomerProfile).filter(CustomerProfile.user_id == user_id).all()
    return profiles

@app.get("/api/customers/{profile_id}", response_model=CustomerProfileSchema)
async def get_customer_profile(profile_id: int, db: Session = Depends(get_db)):
    profile = db.query(CustomerProfile).filter(CustomerProfile.id == profile_id).first()
    if profile is None:
        raise HTTPException(status_code=404, detail="Customer profile not found")
    return profile

@app.post("/api/proposals/generate")
async def generate_proposal(request: ProposalGenerationRequest, user_id: int = 1, db: Session = Depends(get_db)):
    generation_result = await openai_service.generate_proposal(
        request.requirements,
        request.customer_profile
    )
    
    db_proposal = Proposal(
        user_id=user_id,
        title="AI Generated Proposal",
        content=generation_result.get("generated_content", ""),
        draft_status="draft"
    )
    db.add(db_proposal)
    db.commit()
    db.refresh(db_proposal)
    
    return {
        "proposal_id": db_proposal.id,
        "generation_result": generation_result,
        "message": "Proposal generated successfully"
    }

@app.post("/api/proposals/", response_model=ProposalSchema)
async def create_proposal(proposal: ProposalCreate, db: Session = Depends(get_db)):
    db_proposal = Proposal(**proposal.dict())
    db.add(db_proposal)
    db.commit()
    db.refresh(db_proposal)
    return db_proposal

@app.get("/api/proposals/", response_model=List[ProposalSchema])
async def get_proposals(user_id: int = 1, db: Session = Depends(get_db)):
    proposals = db.query(Proposal).filter(Proposal.user_id == user_id).all()
    return proposals

@app.get("/api/proposals/{proposal_id}", response_model=ProposalSchema)
async def get_proposal(proposal_id: int, db: Session = Depends(get_db)):
    proposal = db.query(Proposal).filter(Proposal.id == proposal_id).first()
    if proposal is None:
        raise HTTPException(status_code=404, detail="Proposal not found")
    return proposal

@app.put("/api/proposals/{proposal_id}", response_model=ProposalSchema)
async def update_proposal(proposal_id: int, proposal_update: ProposalUpdate, db: Session = Depends(get_db)):
    proposal = db.query(Proposal).filter(Proposal.id == proposal_id).first()
    if proposal is None:
        raise HTTPException(status_code=404, detail="Proposal not found")
    
    update_data = proposal_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(proposal, field, value)
    
    proposal.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(proposal)
    return proposal

@app.post("/api/visuals/", response_model=VisualElementSchema)
async def create_visual_element(visual: VisualElementCreate, db: Session = Depends(get_db)):
    db_visual = VisualElement(**visual.dict())
    db.add(db_visual)
    db.commit()
    db.refresh(db_visual)
    return db_visual

@app.get("/api/visuals/proposal/{proposal_id}", response_model=List[VisualElementSchema])
async def get_proposal_visuals(proposal_id: int, db: Session = Depends(get_db)):
    visuals = db.query(VisualElement).filter(VisualElement.proposal_id == proposal_id).all()
    return visuals

@app.post("/api/visuals/gantt")
async def generate_gantt_chart(timeline_data: List[dict]):
    config = viz_service.generate_gantt_chart_config(timeline_data)
    return {"chart_config": config}

@app.post("/api/visuals/pricing")
async def generate_pricing_calculator(pricing_data: dict):
    config = viz_service.generate_pricing_calculator_config(pricing_data)
    return {"calculator_config": config}

@app.post("/api/collaboration/", response_model=CollaborationActivitySchema)
async def create_collaboration_activity(activity: CollaborationActivityCreate, db: Session = Depends(get_db)):
    db_activity = CollaborationActivity(**activity.dict())
    db.add(db_activity)
    db.commit()
    db.refresh(db_activity)
    return db_activity

@app.get("/api/collaboration/proposal/{proposal_id}", response_model=List[CollaborationActivitySchema])
async def get_proposal_activities(proposal_id: int, db: Session = Depends(get_db)):
    activities = db.query(CollaborationActivity).filter(CollaborationActivity.proposal_id == proposal_id).all()
    return activities

@app.post("/api/collaboration/comment")
async def add_comment(proposal_id: int, user_id: int, comment: str, db: Session = Depends(get_db)):
    activity = CollaborationActivity(
        proposal_id=proposal_id,
        user_id=user_id,
        action="comment",
        content=comment
    )
    db.add(activity)
    db.commit()
    db.refresh(activity)
    return {"message": "Comment added successfully", "activity_id": activity.id}

@app.post("/api/collaboration/approve")
async def approve_proposal(proposal_id: int, user_id: int, db: Session = Depends(get_db)):
    proposal = db.query(Proposal).filter(Proposal.id == proposal_id).first()
    if proposal:
        proposal.draft_status = "approved"
        db.commit()
    
    activity = CollaborationActivity(
        proposal_id=proposal_id,
        user_id=user_id,
        action="approve",
        content="Proposal approved"
    )
    db.add(activity)
    db.commit()
    
    return {"message": "Proposal approved successfully"}
