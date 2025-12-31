"""
SQLAlchemy database models
"""
from sqlalchemy import Column, Integer, String, Float, Date, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base


class Company(Base):
    __tablename__ = "companies"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    sector = Column(String, index=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    emission_records = relationship("EmissionRecord", back_populates="company")


class EmissionRecord(Base):
    __tablename__ = "emission_records"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    date = Column(Date, index=True, nullable=False)
    
    # Scope emissions
    scope_1_co2e = Column(Float, default=0.0)
    scope_2_co2e = Column(Float, default=0.0)
    scope_3_co2e = Column(Float, default=0.0)
    total_emissions = Column(Float, default=0.0)
    
    # Energy consumption
    energy_kwh = Column(Float, default=0.0)
    
    # Targets
    target_reduction_percent = Column(Float, default=15.0)
    actual_reduction_percent = Column(Float, default=0.0)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    company = relationship("Company", back_populates="emission_records")






