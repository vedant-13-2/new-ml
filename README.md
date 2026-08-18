# PerformAI: Employee Performance & Productivity Prediction System

[![Python 3.11](https://img.shields.io/badge/Python-3.11-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110.0-emerald.svg)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18.2.0-indigo.svg)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4.1-38bdf8.svg)](https://tailwindcss.com/)
[![License: CC BY 4.0](https://img.shields.io/badge/License-CC%20BY%204.0-lightgrey.svg)](https://creativecommons.org/licenses/by/4.0/)

**PerformAI** is a production-style, end-to-end Machine Learning web application engineered to predict employee productivity, explain feature attributions using **SHAP (SHapley Additive exPlanations)**, and generate data-driven HR operational recommendations.

Built on the verified, public **UCI Productivity Prediction of Garment Employees** dataset (1,197 genuine observations), PerformAI incorporates strict Responsible AI safeguards, leak-free feature engineering, and high-performance SaaS aesthetics.

---

## 🌟 Key System Capabilities

- **Proven Machine Learning Pipeline**: Evaluates 7 regression algorithms across 5-fold cross-validation and an 80/20 train-test split. The **Random Forest Regressor** achieved top performance ($R^2 \approx 0.54$, $RMSE \approx 0.11$).
- **Explainable AI (XAI)**: Integrated `shap.TreeExplainer` providing local waterfall attributions and global feature rankings for total transparency.
- **FastAPI REST Service**: Modular backend with Pydantic validation, asynchronous routes, SQLite ORM persistence (`performai.db`), batch CSV evaluation, and Swagger UI `/docs`.
- **Modern Glassmorphic React Dashboard**: High-level operational KPIs, real-time single/batch prediction forms, performance level gauges, SHAP waterfall charts, and interactive historical audit logs.
- **Ethical & Responsible AI Safeguards**: Visible non-automated decision disclaimer ensuring predictions remain human-in-the-loop decision-support tools.

---

## 📊 Dataset Provenance & Leakage Prevention

- **Dataset**: [UCI Garment Worker Productivity Dataset (ID 597)](https://archive.ics.uci.edu/dataset/597/productivity+prediction+of+garment+employees)
- **License**: Creative Commons Attribution 4.0 International (CC BY 4.0)
- **Record Count**: 1,197 genuine records (No synthetic or fabricated data)
- **Target Variable**: `actual_productivity` (Continuous ratio $[0.0, 1.20]$)
- **Target Leakage Safeguards**: The raw `date` timestamp was systematically removed prior to model fitting to prevent temporal memorization.
- **Missing Value Handling**: Median imputation was fitted on train data to handle 42.27% missing values in `wip` (Work In Progress).

---

## 🚀 Quick Start Guide

### Option 1: Running Locally

#### 1. Backend Setup (FastAPI & ML Service)
```bash
# Clone repository and navigate to root directory
cd performai

# Create and activate virtual environment
python -m venv venv
# Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# Linux/macOS:
source venv/bin/activate

# Install backend dependencies
pip install -r requirements.txt

# Run FastAPI development server
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```
> The API will be live at `http://127.0.0.1:8000` (Interactive Docs at `http://127.0.0.1:8000/docs`).

#### 2. Frontend Setup (React + Vite + Tailwind CSS)
```bash
# Open a new terminal tab and navigate to frontend
cd performai/frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```
> The dashboard will be live at `http://localhost:5173`.

---

### Option 2: Docker Compose Deployment

```bash
# Build and launch multi-container stack
docker-compose up --build
```
- **React Dashboard**: `http://localhost:5173`
- **FastAPI Backend**: `http://localhost:8000`

---

## 🧪 Automated Testing Suite

PerformAI includes a complete `pytest` test suite covering feature engineering transformations, preprocessor state, model inference bounds, and FastAPI endpoint status codes.

```bash
# Run pytest from project root
pytest tests/
```

**Test Coverage Summary:**
- `tests/test_ml.py`: Validates feature calculation, imputation, score bounds ($0.0 \le score \le 1.2$), and SHAP list generation.
- `tests/test_api.py`: Validates `/api/v1/health`, `/api/v1/model-info`, `/api/v1/predict`, `/api/v1/history`, and `/api/v1/analytics`.

---

## 📡 API Endpoint Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | System status & online state |
| `GET` | `/api/v1/health` | Database connection & model loaded status |
| `GET` | `/api/v1/model-info` | Champion model metrics, 5-fold CV scores, & hyperparameters |
| `POST` | `/api/v1/predict` | Computes score, performance tier, SHAP features, & HR recommendations |
| `POST` | `/api/v1/predict-batch` | Batch CSV upload evaluation & downloadable predictions |
| `GET` | `/api/v1/history` | Fetches historical prediction audit logs from SQLite DB |
| `GET` | `/api/v1/analytics` | Department/Team aggregated stats & global feature importances |

---

## ⚖️ Responsible AI & Ethical Disclaimer

> **IMPORTANT NOTICE:**  
> PerformAI model predictions and recommendations are engineered solely as **analytical decision-support tools** for operational workforce planning. Predictions must **NEVER** be used as the sole basis for hiring, promotion, compensation, disciplinary action, or termination decisions. Human manager oversight is mandatory.

---

## 📜 Dataset Documentation

For complete documentation on feature definitions, preprocessing transformations, target selection rationale, and license verification, refer to [`DATASET_SOURCE.md`](file:///C:/Users/VEDANT/.gemini/antigravity/scratch/performai/DATASET_SOURCE.md).
