import sqlite3
from sqlalchemy import create_engine, Column, Integer, String, Text, DateTime, JSON, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime

DATABASE_URL = "sqlite:///./proposal_maker.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    name = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    uploaded_docs = relationship("UploadedDoc", back_populates="user")
    customer_profiles = relationship("CustomerProfile", back_populates="user")
    proposals = relationship("Proposal", back_populates="user")
    collaboration_activities = relationship("CollaborationActivity", back_populates="user")

class UploadedDoc(Base):
    __tablename__ = "uploaded_docs"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    file_path = Column(Text)
    extracted_requirements = Column(Text)
    processed_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="uploaded_docs")

class CustomerProfile(Base):
    __tablename__ = "customer_profiles"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    profile_data = Column(JSON)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="customer_profiles")

class Proposal(Base):
    __tablename__ = "proposals"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    title = Column(String)
    content = Column(Text)
    draft_status = Column(String, default="draft")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    user = relationship("User", back_populates="proposals")
    visual_elements = relationship("VisualElement", back_populates="proposal")
    collaboration_activities = relationship("CollaborationActivity", back_populates="proposal")

class VisualElement(Base):
    __tablename__ = "visual_elements"
    
    id = Column(Integer, primary_key=True, index=True)
    proposal_id = Column(Integer, ForeignKey("proposals.id"))
    type = Column(String)  # gantt, pricing_calculator, chart, etc.
    config = Column(JSON)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    proposal = relationship("Proposal", back_populates="visual_elements")

class CollaborationActivity(Base):
    __tablename__ = "collaboration_activity"
    
    id = Column(Integer, primary_key=True, index=True)
    proposal_id = Column(Integer, ForeignKey("proposals.id"))
    user_id = Column(Integer, ForeignKey("users.id"))
    action = Column(String)  # comment, edit, approve, etc.
    content = Column(Text)
    timestamp = Column(DateTime, default=datetime.utcnow)
    
    proposal = relationship("Proposal", back_populates="collaboration_activities")
    user = relationship("User", back_populates="collaboration_activities")

def create_tables():
    Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
