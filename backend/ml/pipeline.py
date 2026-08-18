import pandas as pd
import numpy as np
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder, StandardScaler

# Define features
CATEGORICAL_FEATURES = ['quarter', 'department', 'day']
NUMERICAL_FEATURES = [
    'team', 'targeted_productivity', 'smv', 'wip', 'over_time', 
    'incentive', 'idle_time', 'idle_men', 'no_of_style_change', 
    'no_of_workers', 'overtime_per_worker', 'incentive_per_worker', 
    'wip_per_worker', 'targeted_workload'
]
ALL_INPUT_FEATURES = CATEGORICAL_FEATURES + NUMERICAL_FEATURES
TARGET_COLUMN = 'actual_productivity'

def preprocess_dataframe(df: pd.DataFrame) -> pd.DataFrame:
    """
    Cleans raw DataFrame and applies feature engineering.
    Prevents target leakage by dropping non-generalizable columns like 'date'.
    """
    df_clean = df.copy()

    # Drop target leakage / non-generalizable column
    if 'date' in df_clean.columns:
        df_clean = df_clean.drop(columns=['date'])

    # Sanitize categorical string values (remove trailing whitespaces and convert to string)
    for cat_col in CATEGORICAL_FEATURES:
        if cat_col in df_clean.columns:
            df_clean[cat_col] = df_clean[cat_col].astype(str).str.strip().str.lower()

    # Ensure numeric columns are properly formatted
    raw_num_cols = ['team', 'targeted_productivity', 'smv', 'wip', 'over_time', 
                    'incentive', 'idle_time', 'idle_men', 'no_of_style_change', 'no_of_workers']
    for col in raw_num_cols:
        if col in df_clean.columns:
            df_clean[col] = pd.to_numeric(df_clean[col], errors='coerce')

    # Feature Engineering
    no_workers = df_clean['no_of_workers'].fillna(1.0).replace(0, 1.0)
    over_time = df_clean['over_time'].fillna(0.0)
    incentive = df_clean['incentive'].fillna(0.0)
    wip = df_clean['wip'].fillna(0.0)
    targeted_prod = df_clean['targeted_productivity'].fillna(0.0)
    smv = df_clean['smv'].fillna(0.0)

    df_clean['overtime_per_worker'] = over_time / (no_workers + 1e-5)
    df_clean['incentive_per_worker'] = incentive / (no_workers + 1e-5)
    df_clean['wip_per_worker'] = wip / (no_workers + 1e-5)
    df_clean['targeted_workload'] = targeted_prod * smv

    return df_clean

def get_preprocessor() -> ColumnTransformer:
    """
    Constructs scikit-learn ColumnTransformer for preprocessing numerical and categorical features.
    """
    num_pipeline = Pipeline([
        ('imputer', SimpleImputer(strategy='median')),
        ('scaler', StandardScaler())
    ])

    cat_pipeline = Pipeline([
        ('imputer', SimpleImputer(strategy='most_frequent')),
        ('encoder', OneHotEncoder(handle_unknown='ignore', sparse_output=False))
    ])

    preprocessor = ColumnTransformer(
        transformers=[
            ('num', num_pipeline, NUMERICAL_FEATURES),
            ('cat', cat_pipeline, CATEGORICAL_FEATURES)
        ],
        remainder='drop'
    )

    return preprocessor

def get_feature_names_out(preprocessor: ColumnTransformer) -> list[str]:
    """
    Extracts output feature names after preprocessor column transformations.
    """
    feature_names = []
    
    # Numerical features
    feature_names.extend(NUMERICAL_FEATURES)
    
    # Categorical OneHot features
    try:
        cat_encoder = preprocessor.named_transformers_['cat'].named_steps['encoder']
        cat_encoded_names = cat_encoder.get_feature_names_out(CATEGORICAL_FEATURES)
        feature_names.extend(list(cat_encoded_names))
    except Exception:
        pass

    return feature_names
