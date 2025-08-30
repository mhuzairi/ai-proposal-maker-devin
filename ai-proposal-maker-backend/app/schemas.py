from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime


class UserBase(BaseModel):
    email: str
    name: str

class UserCreate(UserBase):
    pass

class User(UserBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class UploadedDocBase(BaseModel):
    file_path: str
    extracted_requirements: Optional[str] = None

class UploadedDocCreate(UploadedDocBase):
    user_id: int

class UploadedDoc(UploadedDocBase):
    id: int
    user_id: int
    processed_at: datetime
    
    class Config:
        from_attributes = True

class CustomerProfileBase(BaseModel):
    profile_data: Dict[str, Any]

class CustomerProfileCreate(CustomerProfileBase):
    user_id: int

class CustomerProfile(CustomerProfileBase):
    id: int
    user_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class ProposalBase(BaseModel):
    title: str
    content: str
    draft_status: Optional[str] = "draft"

class ProposalCreate(ProposalBase):
    user_id: int

class ProposalUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    draft_status: Optional[str] = None

class Proposal(ProposalBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class VisualElementBase(BaseModel):
    type: str
    config: Dict[str, Any]

class VisualElementCreate(VisualElementBase):
    proposal_id: int

class VisualElement(VisualElementBase):
    id: int
    proposal_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class CollaborationActivityBase(BaseModel):
    action: str
    content: Optional[str] = None

class CollaborationActivityCreate(CollaborationActivityBase):
    proposal_id: int
    user_id: int

class CollaborationActivity(CollaborationActivityBase):
    id: int
    proposal_id: int
    user_id: int
    timestamp: datetime
    
    class Config:
        from_attributes = True

class DocumentAnalysisRequest(BaseModel):
    file_content: str
    file_type: str

class DocumentAnalysisResponse(BaseModel):
    extracted_requirements: str
    key_points: List[str]
    compliance_check: Dict[str, Any]

class ProposalGenerationRequest(BaseModel):
    requirements: str
    customer_profile: Optional[Dict[str, Any]] = None
    template_preferences: Optional[Dict[str, Any]] = None

class ProposalGenerationResponse(BaseModel):
    generated_content: str
    sections: List[Dict[str, str]]
    suggestions: List[str]
