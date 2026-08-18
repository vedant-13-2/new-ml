import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

import pytest
import pandas as pd
import numpy as np
from backend.ml.pipeline import preprocess_dataframe, get_preprocessor, ALL_INPUT_FEATURES
from backend.schemas.prediction import PredictionInput
from backend.services.ml_service import get_ml_service

def test_preprocess_dataframe():
    sample_df = pd.DataFrame([{
        "date": "1/1/2015",
        "quarter": "Quarter1 ",
        "department": "finishing ",
        "day": "Thursday",
        "team": 8,
        "targeted_productivity": 0.80,
        "smv": 26.16,
        "wip": 1108.0,
        "over_time": 7080.0,
        "incentive": 98.0,
        "idle_time": 0.0,
        "idle_men": 0.0,
        "no_of_style_change": 0,
        "no_of_workers": 59.0,
        "actual_productivity": 0.94
    }])
    
    df_clean = preprocess_dataframe(sample_df)

    # Date column should be dropped to prevent target leakage
    assert "date" not in df_clean.columns
    # Whitespace in categorical columns should be stripped
    assert df_clean["department"].iloc[0] == "finishing"
    assert df_clean["quarter"].iloc[0] == "quarter1"
    
    # Check engineered features
    assert "overtime_per_worker" in df_clean.columns
    assert "incentive_per_worker" in df_clean.columns
    assert "wip_per_worker" in df_clean.columns
    assert "targeted_workload" in df_clean.columns
    
    assert round(df_clean["overtime_per_worker"].iloc[0], 2) == round(7080.0 / 59.0, 2)

def test_ml_service_predict_single():
    ml_service = get_ml_service()
    assert ml_service.model is not None, "Model failed to load"

    valid_input = PredictionInput(
        quarter="Quarter1",
        department="sewing",
        day="Thursday",
        team=8,
        targeted_productivity=0.80,
        smv=26.16,
        wip=1108.0,
        over_time=7080.0,
        incentive=98.0,
        idle_time=0.0,
        idle_men=0.0,
        no_of_style_change=0,
        no_of_workers=59.0
    )

    result = ml_service.predict_single(valid_input)

    assert "predicted_productivity" in result
    assert 0.0 <= result["predicted_productivity"] <= 1.2
    assert "performance_category" in result
    assert "shap_contributions" in result
    assert len(result["shap_contributions"]) > 0
    assert "recommendations" in result
    assert len(result["recommendations"]) > 0
