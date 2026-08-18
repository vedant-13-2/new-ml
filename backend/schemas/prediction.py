from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional, Union

class PredictionInput(BaseModel):
    quarter: str = Field(..., example="Quarter1", description="Quarter of the month (Quarter1 to Quarter5)")
    department: str = Field(..., example="sewing", description="Department (sewing, finishing, sweeping)")
    day: str = Field(..., example="Thursday", description="Day of the week")
    team: int = Field(..., ge=1, le=12, example=8, description="Team identifier number (1 to 12)")
    targeted_productivity: float = Field(..., ge=0.01, le=1.0, example=0.80, description="Management targeted productivity ratio (0.01 - 1.00)")
    smv: float = Field(..., ge=0.0, le=100.0, example=26.16, description="Standard Minute Value (allocated minutes per task)")
    wip: Optional[float] = Field(0.0, ge=0.0, example=1108.0, description="Work In Progress (unfinished count)")
    over_time: float = Field(..., ge=0.0, example=7080.0, description="Total overtime in minutes")
    incentive: float = Field(..., ge=0.0, example=98.0, description="Financial incentive in BDT")
    idle_time: float = Field(0.0, ge=0.0, example=0.0, description="Idle time in minutes due to interruptions")
    idle_men: float = Field(0.0, ge=0.0, example=0.0, description="Number of idle workers")
    no_of_style_change: int = Field(0, ge=0, example=0, description="Number of product style changes")
    no_of_workers: float = Field(..., ge=1.0, example=59.0, description="Total number of workers in team")

class ShapContribution(BaseModel):
    feature: str
    impact: float
    value: Union[str, float, int]

class PredictionResponse(BaseModel):
    predicted_productivity: float
    performance_category: str
    performance_level: str
    targeted_productivity: float
    productivity_gap: float
    shap_contributions: List[ShapContribution]
    recommendations: List[str]
    model_name: str
    timestamp: str

class PredictionHistoryItem(BaseModel):
    id: int
    timestamp: str
    department: str
    team: int
    quarter: str
    day: str
    predicted_score: float
    performance_category: str
    input_features: Dict[str, Any]
    shap_contributions: List[ShapContribution]
    recommendations: List[str]

    class Config:
        from_attributes = True

class ModelInfoResponse(BaseModel):
    model_name: str
    version: str
    dataset_name: str
    license: str
    trained_at: str
    test_r2: float
    test_rmse: float
    test_mae: float
    cv_r2_mean: float
    cv_r2_std: float
    feature_count: int
    all_models_compared: Dict[str, Any]

class AnalyticsResponse(BaseModel):
    total_predictions: int
    average_productivity: float
    category_distribution: Dict[str, int]
    department_performance: Dict[str, float]
    team_performance: Dict[str, float]
    feature_importance: List[Dict[str, Any]]
    dataset_stats: Dict[str, Any]
