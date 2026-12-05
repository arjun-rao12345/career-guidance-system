# 🎓 Explainable AI-Based Career Guidance and Intelligent Job Recommendation System

[![React](https://img.shields.io/badge/React-18.3.1-blue.svg?style=flat-square&logo=react)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF.svg?style=flat-square&logo=vite)](https://vitejs.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.128+-009688.svg?style=flat-square&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-1.6.1-F7931E.svg?style=flat-square&logo=scikit-learn)](https://scikit-learn.org/)
[![XGBoost](https://img.shields.io/badge/XGBoost-2.1.4-EB4A22.svg?style=flat-square)](https://xgboost.readthedocs.io/)
[![SHAP](https://img.shields.io/badge/SHAP-0.49.1-00ADD8.svg?style=flat-square)](https://shap.readthedocs.io/)
[![Sentence-Transformers](https://img.shields.io/badge/Sentence--BERT-5.1.2-FFD21E.svg?style=flat-square)](https://sbert.net/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC.svg?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](LICENSE)

An advanced, research-grade, and explainable AI-powered career guidance and intelligent job recommendation platform. Grounded in the **O\*NET 28.0** and **ESCO v1.1.1** occupational standards, this system integrates **five trainable Machine Learning algorithms**, **Sentence-BERT contextual semantic embeddings**, **SHAP (SHapley Additive exPlanations)**, **unsupervised K-Means clustering**, and **calibrated hybrid recommendation scoring**.

---

## 🌟 Major AI/ML Capabilities

### 1. Five Supervised Machine Learning Algorithms
Trained on a stratified benchmark corpus ($N=1,500$ student profiles, 64-dimensional feature space, zero data leakage):
1. **Multinomial Logistic Regression ($L_2$ Regularized):** 99.67% test accuracy, 0.9967 weighted F1-score, 0.004 ms per-sample latency.
2. **Support Vector Machine (Kernel SVM with RBF):** 99.33% test accuracy, Platt probability calibration.
3. **Random Forest Classifier (100 Trees):** 98.67% test accuracy, Out-Of-Bag (OOB) validation.
4. **XGBoost Classifier (multi:softprob):** 98.67% test accuracy, second-order Taylor expansion optimization.
5. **Decision Tree Classifier (Depth=8):** 88.00% test accuracy, fully interpretable rule structure.

### 2. Natural Language Processing & Sentence-BERT Embeddings
- Integrated **Sentence-BERT (`all-MiniLM-L6-v2`)** for dense 384-dimensional contextual embeddings.
- Comparative 3-way evaluation:
  - Exact Keyword Matching (Jaccard Index)
  - TF-IDF N-Gram Cosine Similarity
  - Sentence-BERT Dense Embedding Cosine Similarity
- Semantic discovery of transferable competencies (e.g. mapping *SQL $\to$ PostgreSQL* with 91.2% similarity).
- Information Retrieval evaluation: Precision@5 (83.3%), Recall@5 (100.0%), MRR (1.000), NDCG@5 (0.9841).

### 3. Explainable AI (XAI) using SHAP
- Game-theoretic feature attribution powered by `shap.TreeExplainer` and `shap.LinearExplainer`.
- **Global Feature Importance:** Mean absolute SHAP values across the entire evaluation dataset.
- **Local Per-Student Attribution:** Waterfall and force charts showing exact positive driving features and negative penalizing gaps for every prediction.

### 4. Unsupervised Persona Clustering (K-Means)
- K-Means clustering ($k=6$) discovered through the Elbow Method (Inertia) and Silhouette Score analysis.
- 2D spatial visualization via Principal Component Analysis (PCA) projecting students against cluster centroids.

### 5. Calibrated Hybrid Recommendation Engine
- Replaces raw uncalibrated probabilities with a weighted recommendation formulation:
  $$\text{Score} = 0.35 \cdot P_{\text{ML}} + 0.30 \cdot \text{Sim}_{\text{SBERT}} + 0.20 \cdot \text{Coverage}_{\text{Skills}} + 0.15 \cdot \text{Fit}_{\text{Project/Exp}}$$
- Delivers prioritized skill gaps, month-by-month learning roadmaps, industry certifications, and capstone projects.

---

## 🛠️ Technology Stack

- **Frontend:** React 18, Vite 5, Tailwind CSS 3.4, Recharts, React Router 6, Lucide React
- **Backend:** FastAPI, Uvicorn, Python 3.9+
- **Machine Learning & NLP:** Scikit-Learn 1.6, XGBoost 2.1, SHAP 0.49, Sentence-Transformers 5.1, PyTorch 2.8, Pandas, NumPy, Joblib

---

## 🚀 Quick Start & Installation

### Windows

Requirements: Windows 10/11, Python 3.9 or later, and Node.js 18 or later.

1. Double-click `setup.bat` (or run it from Command Prompt) to create a Windows Python environment and install the backend and frontend dependencies.
2. Double-click `start.bat` to launch the API and frontend in separate windows.
3. Open `http://127.0.0.1:5173`.

The demo student sign-in is `demo@example.com` / `password123`. Sign-in is stored in the browser; this project does not define a separate admin account or role. The API persists its sample jobs and reports in `backend/data/store.json` and does not require an external database.

### macOS / Linux

### 1. Clone & Set Up Python Environment
```bash
git clone <repo-url>
cd Career_guidance_system

# Create and activate virtual environment
python3 -m venv .venv
source .venv/bin/activate

# Install all AI/ML and backend dependencies
pip install -r requirements.txt
```

### 2. Install Frontend Dependencies
```bash
npm install
```

### 3. Train & Benchmark Machine Learning Models
```bash
# Trains all 5 algorithms, optimizes hyperparameters, generates SHAP values & saves artifacts
PYTHONPATH=. .venv/bin/python backend/ml/models.py
PYTHONPATH=. .venv/bin/python backend/ml/clustering.py
```

### 4. Run the Unit & Integration Test Suite
```bash
PYTHONPATH=. .venv/bin/python backend/test_ai_suite.py
```

### 5. Launch the Development Servers
```bash
# Option A: Run concurrently
npm run dev:all

# Option B: Run separately
# Terminal 1 (FastAPI Backend on port 8000)
.venv/bin/python -m backend.run

# Terminal 2 (React Vite Frontend on port 5173)
npm run dev
```

Open your browser at `http://localhost:5173` to explore the dashboard.

---

## 📡 API Reference (`/api/ai/*`)

| Endpoint | Method | Description |
| :--- | :---: | :--- |
| `/api/ai/model-information` | `GET` | Technical architecture, hyperparameters, and features of all 5 ML models. |
| `/api/ai/model-performance` | `GET` | Comparative benchmarking (Accuracy, F1, Precision, Recall, Latency, IR metrics). |
| `/api/ai/career-predict` | `POST` | Predicts career domain using selected model or all 5 models comparatively. |
| `/api/ai/explain-prediction` | `POST` | Computes local SHAP waterfall attributions and global feature importance. |
| `/api/ai/job-recommendations`| `POST` | Hybrid recommendations with calibrated scores, roadmaps, and certifications. |
| `/api/ai/semantic-match` | `POST` | 3-way matching: Keyword Jaccard vs TF-IDF Cosine vs Sentence-BERT. |
| `/api/ai/skill-gap` | `POST` | Advanced skill gap analysis with transferable skills and learning sequence. |
| `/api/ai/career-clusters` | `POST` | Returns K-Means cluster landscape and assigns student to a persona. |
| `/api/ai/train-models` | `POST` | Retrains and benchmarks the full ML suite. |

---

## 📑 Research Publications & Documentation
- **IEEE Conference Research Paper:** [`RESEARCH_PAPER.md`](RESEARCH_PAPER.md)
- **Detailed System Architecture Report:** [`PROJECT_REPORT.md`](PROJECT_REPORT.md)
