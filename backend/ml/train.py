import os
import sys

# Ensure root directory is in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

import json
import joblib
import numpy as np
import pandas as pd
from datetime import datetime
from sklearn.model_selection import train_test_split, KFold, cross_val_score

from sklearn.linear_model import LinearRegression, Ridge, Lasso
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor, HistGradientBoostingRegressor
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
import shap

from backend.ml.pipeline import (
    preprocess_dataframe, 
    get_preprocessor, 
    get_feature_names_out,
    CATEGORICAL_FEATURES,
    NUMERICAL_FEATURES,
    ALL_INPUT_FEATURES,
    TARGET_COLUMN
)

# Optional modern gradient boosting frameworks
try:
    from xgboost import XGBRegressor
    HAS_XGBOOST = True
except ImportError:
    HAS_XGBOOST = False

try:
    from lightgbm import LGBMRegressor
    HAS_LIGHTGBM = True
except ImportError:
    HAS_LIGHTGBM = False


def train_and_evaluate():
    print("=== Starting PerformAI Model Training Pipeline ===")

    # 1. Load Dataset
    raw_path = os.path.join("data", "raw", "garments_worker_productivity.csv")
    if not os.path.exists(raw_path):
        raise FileNotFoundError(f"Raw dataset not found at {raw_path}")

    df_raw = pd.read_csv(raw_path)
    print(f"Loaded raw dataset: {df_raw.shape[0]} rows, {df_raw.shape[1]} columns.")

    # 2. Preprocess & Feature Engineering
    df_clean = preprocess_dataframe(df_raw)
    
    # Isolate Target and Input Features
    X = df_clean[ALL_INPUT_FEATURES]
    y = df_clean[TARGET_COLUMN]

    print(f"Features count: {len(ALL_INPUT_FEATURES)} (Categorical: {len(CATEGORICAL_FEATURES)}, Numerical: {len(NUMERICAL_FEATURES)})")

    # 3. Train-Test Split (80/20)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42
    )
    print(f"Train set: {len(X_train)} samples | Test set: {len(X_test)} samples")

    # 4. Fit Preprocessing Pipeline
    preprocessor = get_preprocessor()
    X_train_trans = preprocessor.fit_transform(X_train)
    X_test_trans = preprocessor.transform(X_test)

    # Get feature names after transformation
    transformed_feature_names = get_feature_names_out(preprocessor)
    print(f"Transformed feature count: {X_train_trans.shape[1]}")

    # 5. Define Candidate Models
    candidate_models = {
        "Linear Regression": LinearRegression(),
        "Ridge Regression": Ridge(alpha=1.0, random_state=42),
        "Lasso Regression": Lasso(alpha=0.001, random_state=42),
        "Random Forest": RandomForestRegressor(n_estimators=150, max_depth=12, random_state=42),
        "Gradient Boosting": GradientBoostingRegressor(n_estimators=150, max_depth=5, learning_rate=0.08, random_state=42),
        "HistGradient Boosting": HistGradientBoostingRegressor(max_iter=150, max_depth=6, random_state=42)
    }

    if HAS_XGBOOST:
        candidate_models["XGBoost"] = XGBRegressor(n_estimators=150, max_depth=5, learning_rate=0.08, random_state=42)

    if HAS_LIGHTGBM:
        candidate_models["LightGBM"] = LGBMRegressor(n_estimators=150, max_depth=5, learning_rate=0.08, random_state=42, verbose=-1)

    # 6. Evaluate Models using 5-Fold CV and Unseen Test Set
    kf = KFold(n_splits=5, shuffle=True, random_state=42)
    results = {}
    best_model_name = None
    best_r2 = -float("inf")
    best_model_obj = None

    print("\n--- Model Evaluation & Comparison ---")
    for name, model in candidate_models.items():
        # 5-Fold Cross Validation on Train Set
        cv_scores = cross_val_score(model, X_train_trans, y_train, cv=kf, scoring='r2')
        cv_r2_mean = float(np.mean(cv_scores))
        cv_r2_std = float(np.std(cv_scores))

        # Train on Full Training Set
        model.fit(X_train_trans, y_train)

        # Unseen Test Set Evaluation
        y_pred = model.predict(X_test_trans)
        test_r2 = float(r2_score(y_test, y_pred))
        test_rmse = float(np.sqrt(mean_squared_error(y_test, y_pred)))
        test_mae = float(mean_absolute_error(y_test, y_pred))

        results[name] = {
            "cv_r2_mean": cv_r2_mean,
            "cv_r2_std": cv_r2_std,
            "test_r2": test_r2,
            "test_rmse": test_rmse,
            "test_mae": test_mae
        }

        print(f"[{name}] -> CV R²: {cv_r2_mean:.4f} (±{cv_r2_std:.4f}) | Test R²: {test_r2:.4f} | RMSE: {test_rmse:.4f} | MAE: {test_mae:.4f}")

        if test_r2 > best_r2:
            best_r2 = test_r2
            best_model_name = name
            best_model_obj = model

    print(f"\n=> Best Selected Model: {best_model_name} with Test R² = {best_r2:.4f}")

    # 7. Initialize SHAP Explainer
    print("Building SHAP Explainer...")
    try:
        if isinstance(best_model_obj, (RandomForestRegressor, GradientBoostingRegressor, HistGradientBoostingRegressor)) or HAS_XGBOOST and isinstance(best_model_obj, XGBRegressor) or HAS_LIGHTGBM and isinstance(best_model_obj, LGBMRegressor):
            explainer = shap.TreeExplainer(best_model_obj)
        else:
            explainer = shap.Explainer(best_model_obj, X_train_trans[:100])
    except Exception as e:
        print(f"TreeExplainer warning ({e}), falling back to Kernel/Explainer...")
        explainer = shap.Explainer(best_model_obj.predict, X_train_trans[:50])

    # 8. Save Artifacts
    artifacts_dir = os.path.join("backend", "models", "artifacts")
    os.makedirs(artifacts_dir, exist_ok=True)

    joblib.dump(best_model_obj, os.path.join(artifacts_dir, "model.joblib"))
    joblib.dump(preprocessor, os.path.join(artifacts_dir, "preprocessor.joblib"))
    joblib.dump(explainer, os.path.join(artifacts_dir, "shap_explainer.joblib"))

    # Feature Names Artifact
    feature_meta = {
        "categorical_features": CATEGORICAL_FEATURES,
        "numerical_features": NUMERICAL_FEATURES,
        "all_input_features": ALL_INPUT_FEATURES,
        "transformed_feature_names": transformed_feature_names
    }
    with open(os.path.join(artifacts_dir, "feature_names.json"), "w") as f:
        json.dump(feature_meta, f, indent=2)

    # Metrics Artifact
    metrics_meta = {
        "all_models": results,
        "best_model": {
            "name": best_model_name,
            "metrics": results[best_model_name]
        }
    }
    with open(os.path.join(artifacts_dir, "metrics.json"), "w") as f:
        json.dump(metrics_meta, f, indent=2)

    # Dataset & Model Metadata Artifact
    dataset_stats = {
        "total_records": int(len(df_raw)),
        "target_mean": float(y.mean()),
        "target_std": float(y.std()),
        "target_min": float(y.min()),
        "target_max": float(y.max()),
        "quarter_distribution": df_clean['quarter'].value_counts().to_dict(),
        "department_distribution": df_clean['department'].value_counts().to_dict()
    }
    
    metadata = {
        "system_name": "PerformAI",
        "version": "1.0.0",
        "dataset_name": "UCI Productivity Prediction of Garment Employees",
        "license": "CC BY 4.0",
        "trained_at": datetime.now().isoformat(),
        "selected_model": best_model_name,
        "test_r2": best_r2,
        "dataset_stats": dataset_stats
    }
    with open(os.path.join(artifacts_dir, "metadata.json"), "w") as f:
        json.dump(metadata, f, indent=2)

    print("=== Training Complete. All Artifacts Successfully Exported! ===")

if __name__ == "__main__":
    train_and_evaluate()
