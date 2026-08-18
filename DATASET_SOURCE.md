# PerformAI Dataset Source & Provenance Documentation

## 1. Dataset Identification & License

- **Dataset Name**: Productivity Prediction of Garment Employees
- **Source Repository**: UCI Machine Learning Repository
- **Dataset ID**: 597
- **Official URL**: [https://archive.ics.uci.edu/dataset/597/productivity+prediction+of+garment+employees](https://archive.ics.uci.edu/dataset/597/productivity+prediction+of+garment+employees)
- **License**: Creative Commons Attribution 4.0 International (**CC BY 4.0**)
- **Data Collector / Authors**: Imran, Ali (2020), Garment Employee Productivity Dataset, UCI Machine Learning Repository.
- **Dataset Provenance**: Real-world operational data collected from a garment manufacturing company over a period of 3 months.
- **Synthetic Data Declaration**: **0% Synthetic Data**. All records are genuine, verified historical observations from garment production operations.

---

## 2. Dataset Overview & Dimensions

- **Total Records (Rows)**: 1,197
- **Total Features (Columns)**: 15 (1 Target, 1 Date Feature dropped, 13 Original Predictors + Engineered Features)
- **Missing Values Audit**: `wip` (Work In Progress) contains 506 missing entries (42.27%), which occurs primarily in the finishing department where WIP tracking is not applicable. Handled via median/zero imputation with an explicit `wip_is_missing` indicator.

---

## 3. Target Variable & Task Definition

- **Target Variable**: `actual_productivity`
- **Data Type**: Continuous numeric (`float64`)
- **Range**: `[0.233705, 1.120437]`
- **Mean**: `0.735091`, **Std Dev**: `0.174488`
- **ML Task**: **Regression** (Predicting actual productivity ratio achieved by team).
- **Business Performance Tier Mapping**:
  - **Needs Improvement**: `< 0.60`
  - **Meets Expectations**: `0.60 - 0.75`
  - **High Performance**: `0.75 - 0.85`
  - **Outstanding Performance**: `> 0.85`

---

## 4. Feature Schema & Engineering

### Original Predictor Features

| Feature Name | Data Type | Description | Handling Strategy |
| :--- | :--- | :--- | :--- |
| `quarter` | Categorical | Portion of the month (Quarter1 to Quarter5) | OneHotEncoder |
| `department` | Categorical | Associated department ('sewing', 'finishing', 'sweeping') | Whitespace stripped, OneHotEncoder |
| `day` | Categorical | Day of the week (Thursday to Wednesday) | OneHotEncoder |
| `team` | Integer | Team number (1 to 12) | Numeric / OneHot |
| `targeted_productivity` | Float | Target productivity set by authority (0.07 to 0.80) | Scaled |
| `smv` | Float | Standard Minute Value (allocated time for task) | Scaled |
| `wip` | Float | Work in progress (unfinished items count) | SimpleImputer (median) |
| `over_time` | Float | Amount of overtime in minutes per team | Scaled |
| `incentive` | Float | Financial incentive in BDT | Scaled |
| `idle_time` | Float | Idle time in minutes due to interruptions | Scaled |
| `idle_men` | Float | Number of workers idle due to interruptions | Scaled |
| `no_of_style_change` | Integer | Number of style changes for a product | Scaled |
| `no_of_workers` | Float | Number of workers in team | Scaled |

### Target Leakage & Excluded Features

- **`date`**: Removed to avoid temporal overfitting and ensure the model generalizes to future operational periods regardless of date timestamps.
- **`actual_productivity`**: Isolated as target; excluded from input feature space.

### Engineered Features

1. `overtime_per_worker`: `over_time / (no_of_workers + 1e-5)` — Measures individual overtime burden.
2. `incentive_per_worker`: `incentive / (no_of_workers + 1e-5)` — Normalizes financial incentive per team member.
3. `wip_per_worker`: `wip / (no_of_workers + 1e-5)` — Work in progress per team member.
4. `targeted_workload`: `targeted_productivity * smv` — Composite metric of expected total workload minutes.

---

## 5. Dataset Limitations & Ethical Considerations

1. **Industry-Specific Context**: Data represents garment manufacturing teams. Direct application to software engineering or corporate administrative roles without retraining is not recommended.
2. **Team-Level Aggregation**: Metrics are recorded at the operational team level rather than per individual worker, preventing individual micro-management or individual target tracking.
3. **Missing Work In Progress (WIP)**: 42.27% of WIP entries are missing, primarily in finishing departments. Imputation strategy and missing indicators are required.
