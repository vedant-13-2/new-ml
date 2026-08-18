from sqlalchemy import Column, Integer, Float, String, DateTime, JSON
from datetime import datetime, timezone
from backend.utils.db import Base

class PredictionRecord(Base):
    __tablename__ = "prediction_history"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)
    department = Column(String(50), nullable=False)
    team = Column(Integer, nullable=False)
    quarter = Column(String(50), nullable=False)
    day = Column(String(50), nullable=False)
    
    # Target prediction details
    predicted_score = Column(Float, nullable=False)
    performance_category = Column(String(50), nullable=False)
    
    # Detailed payload & SHAP analysis
    input_features = Column(JSON, nullable=False)
    shap_contributions = Column(JSON, nullable=False)
    recommendations = Column(JSON, nullable=False)
