"""
Pydantic schemas for request/response validation
"""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date, datetime


class CompanyBase(BaseModel):
    name: str
    sector: str


class CompanyCreate(CompanyBase):
    pass


class CompanyResponse(CompanyBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True
        orm_mode = True


class EmissionRecordBase(BaseModel):
    company_id: int
    date: date
    scope_1_co2e: float = 0.0
    scope_2_co2e: float = 0.0
    scope_3_co2e: float = 0.0
    total_emissions: float = 0.0
    energy_kwh: float = 0.0
    target_reduction_percent: float = 15.0
    actual_reduction_percent: float = 0.0


class EmissionRecordResponse(EmissionRecordBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True
        orm_mode = True


class DashboardStats(BaseModel):
    total_companies: int
    total_emissions: float
    total_energy_kwh: float
    average_reduction: float
    companies_by_sector: dict
    top_companies: List[dict]
    recent_activity: List[dict]
    trends: dict


class AIQueryRequest(BaseModel):
    query: str = Field(..., description="AI'ya sorulacak soru")


class AIQueryResponse(BaseModel):
    response: str
    timestamp: datetime = Field(default_factory=datetime.now)

