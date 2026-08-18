import os
import json
import joblib
import pandas as pd
import numpy as np
from datetime import datetime
from typing import Dict, Any, List

from backend.ml.pipeline import (
    preprocess_dataframe, 
    ALL_INPUT_FEATURES, 
    CATEGORICAL_FEATURES, 
    NUMERICAL_FEATURES
)
from backend.schemas.prediction import PredictionInput, PredictionResponse, ShapContribution
from backend.services.recommendation import generate_hr_recommendations
from backend.utils.logger import get_logger

logger = get_logger("MLService")

class MLService:
    def __init__(self):
        self.artifacts_dir = os.path.join(
            os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "models", "artifacts"
        )
        self.model = None
        self.preprocessor = None
        self.explainer = None
        self.feature_names = {}
        self.metrics = {}
        self.metadata = {}
        self.load_artifacts()

    def load_artifacts(self):
        """Loads fitted ML model, preprocessor, SHAP explainer, and metadata artifacts."""
        try:
            model_path = os.path.join(self.artifacts_dir, "model.joblib")
            prep_path = os.path.join(self.artifacts_dir, "preprocessor.joblib")
            shap_path = os.path.join(self.artifacts_dir, "shap_explainer.joblib")
            feat_path = os.path.join(self.artifacts_dir, "feature_names.json")
            metr_path = os.path.join(self.artifacts_dir, "metrics.json")
            meta_path = os.path.join(self.artifacts_dir, "metadata.json")

            if not os.path.exists(model_path):
                raise FileNotFoundError(f"Model artifact missing at {model_path}")

            self.model = joblib.load(model_path)
            self.preprocessor = joblib.load(prep_path)
            self.explainer = joblib.load(shap_path)

            with open(feat_path, "r") as f:
                self.feature_names = json.load(f)
            with open(metr_path, "r") as f:
                self.metrics = json.load(f)
            with open(meta_path, "r") as f:
                self.metadata = json.load(f)

            logger.info(f"Loaded ML Model '{self.metadata.get('selected_model')}' successfully.")
        except Exception as e:
            logger.error(f"Error loading ML artifacts: {e}")
            raise e

    def get_performance_tier(self, score: float) -> tuple[str, str]:
        """Maps predicted productivity score to human-readable performance level and category badge."""
        if score < 0.60:
            return "Needs Improvement", "Low"
        elif score < 0.75:
            return "Meets Expectations", "Moderate"
        elif score < 0.85:
            return "High Performance", "High"
        else:
            return "Outstanding Performance", "Exceptional"

    def compute_shap_contributions(self, X_trans: np.ndarray, input_dict: Dict[str, Any]) -> List[ShapContribution]:
        """
        Computes SHAP feature contributions and maps transformed feature values 
        back to interpretable input feature labels.
        """
        try:
            shap_vals = self.explainer(X_trans)
            if hasattr(shap_vals, "values"):
                vals = shap_vals.values[0]
            else:
                vals = np.array(shap_vals)[0]

            transformed_names = self.feature_names.get("transformed_feature_names", [])

            # Aggregate SHAP values back to original feature categories
            feature_impacts = {}
            for name, val in zip(transformed_names, vals):
                val = float(val)
                # Check if it corresponds to an original feature name
                orig_feat = name
                for feat in ALL_INPUT_FEATURES:
                    if name.startswith(feat) or name == feat:
                        orig_feat = feat
                        break
                feature_impacts[orig_feat] = feature_impacts.get(orig_feat, 0.0) + val

            contributions = []
            for feat, impact in feature_impacts.items():
                val = input_dict.get(feat, "N/A")
                contributions.append(
                    ShapContribution(
                        feature=feat,
                        impact=round(impact, 4),
                        value=val if isinstance(val, (int, float, str)) else str(val)
                    )
                )

            # Sort by absolute impact magnitude descending
            contributions.sort(key=lambda x: abs(x.impact), reverse=True)
            return contributions[:10]  # Return top 10 impactful features
        except Exception as e:
            logger.warning(f"SHAP computation warning: {e}")
            # Fallback simple contribution structure
            return [
                ShapContribution(feature=f, impact=0.0, value=input_dict.get(f, "N/A"))
                for f in ALL_INPUT_FEATURES[:5]
            ]

    def predict_single(self, input_data: PredictionInput) -> Dict[str, Any]:
        """Runs single prediction and generates explainable SHAP analysis & recommendations."""
        raw_dict = input_data.model_dump()
        df = pd.DataFrame([raw_dict])

        # Preprocess DataFrame
        df_clean = preprocess_dataframe(df)
        X_trans = self.preprocessor.transform(df_clean)

        # Model Prediction
        pred_raw = float(self.model.predict(X_trans)[0])
        predicted_score = round(max(0.0, min(1.2, pred_raw)), 4)

        cat, level = self.get_performance_tier(predicted_score)
        gap = round(predicted_score - input_data.targeted_productivity, 4)

        # SHAP Analysis
        shap_list = self.compute_shap_contributions(X_trans, raw_dict)
        shap_dicts = [s.model_dump() for s in shap_list]

        # HR Recommendations
        recs = generate_hr_recommendations(
            predicted_score=predicted_score,
            targeted_productivity=input_data.targeted_productivity,
            input_data=raw_dict,
            shap_contributions=shap_dicts
        )

        return {
            "predicted_productivity": predicted_score,
            "performance_category": cat,
            "performance_level": level,
            "targeted_productivity": input_data.targeted_productivity,
            "productivity_gap": gap,
            "shap_contributions": shap_list,
            "recommendations": recs,
            "model_name": self.metadata.get("selected_model", "Random Forest"),
            "timestamp": datetime.now().isoformat()
        }

    def get_model_info(self) -> Dict[str, Any]:
        """Returns trained model metrics, CV scores, hyperparameters, and dataset metadata."""
        best_info = self.metrics.get("best_model", {})
        best_metrics = best_info.get("metrics", {})


        return {
            "model_name": self.metadata.get("selected_model", "Random Forest"),
            "version": self.metadata.get("version", "1.0.0"),
            "dataset_name": self.metadata.get("dataset_name", "UCI Garment Productivity"),
            "license": self.metadata.get("license", "CC BY 4.0"),
            "trained_at": self.metadata.get("trained_at", ""),
            "test_r2": round(best_metrics.get("test_r2", 0.0), 4),
            "test_rmse": round(best_metrics.get("test_rmse", 0.0), 4),
            "test_mae": round(best_metrics.get("test_mae", 0.0), 4),
            "cv_r2_mean": round(best_metrics.get("cv_r2_mean", 0.0), 4),
            "cv_r2_std": round(best_metrics.get("cv_r2_std", 0.0), 4),
            "feature_count": len(self.feature_names.get("all_input_features", [])),
            "all_models_compared": self.metrics.get("all_models", {})
        }

# Global singleton instance
ml_service_instance = None

def get_ml_service() -> MLService:
    global ml_service_instance
    if ml_service_instance is None:
        ml_service_instance = MLService()
    return ml_service_instance
