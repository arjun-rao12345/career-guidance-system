# 🎓 Career Guidance System (CGS)

[![React](https://img.shields.io/badge/React-18.3.1-blue.svg?style=flat-square&logo=react)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF.svg?style=flat-square&logo=vite)](https://vitejs.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688.svg?style=flat-square&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC.svg?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![Python](https://img.shields.io/badge/Python-3.10+-3776AB.svg?style=flat-square&logo=python)](https://www.python.org/)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](LICENSE)

An intelligent, AI-powered career counseling and placement readiness platform. Designed to help students and job seekers evaluate their resumes, identify critical skill gaps, receive personalized role recommendations, discover curated job openings, and track career milestones with comprehensive progress reports.

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [System Architecture](#-system-architecture)
- [Tech Stack](#-tech-stack)
- [Project Directory Structure](#-project-directory-structure)
- [Prerequisites](#-prerequisites)
- [Installation & Quick Start](#-installation--quick-start)
- [Running the Application](#-running-the-application)
- [API Reference](#-api-reference)
- [Demo Account & Testing](#-demo-account--testing)
- [Configuration & Scripts](#-configuration--scripts)
- [License](#-license)

---

## 🌟 Overview

The **Career Guidance System** acts as a personal career mentor. By analyzing candidate resumes against industry-standard skill benchmarks, the platform computes personalized match scores for various tech roles (e.g., Data Scientist, Frontend Developer, Backend Developer, DevOps Engineer, Full Stack Developer). 

It bridges the gap between academic preparation and industry expectations through actionable insights, personalized learning roadmaps, and targeted job opportunities.

---

## ✨ Key Features

### 📄 1. Multi-Format Resume Parser & AI Skill Analyzer
- **Format Support**: In-browser extraction from **PDF** (via `pdfjs-dist`), **DOCX** (via `mammoth`), and **TXT/MD** files.
- **Skill Extraction**: Automatic keyword matching against a rich dictionary of technical and soft skills.
- **Readiness Scoring**: Generates an overall profile readiness score, highlights core strengths, and identifies missing skills.

### 🎯 2. Personalized Career & Role Recommendations
- Evaluates skill overlap against role requirements to produce percentage-based match metrics.
- Provides target salary bands (e.g., ₹18-25 LPA), hiring companies, and direct job application links.
- Requires resume upload to unlock tailor-made recommendations.

### 💼 3. Curated Job Board & Application Tracker
- Explore high-relevance job listings with real-time match indicators.
- Bookmark jobs to **Saved Jobs** or click **Apply** to open official application pages.
- Automatically tracks application history and updates dashboard analytics.

### 📊 4. Interactive Student Dashboard
- **Key Metrics**: Real-time counter for submitted applications, matching roles, profile views, and extracted skills.
- **Placement Readiness Indicator**: Visual progress tracker showing current market readiness.
- **Activity Feed**: Chronological log of recent actions (e.g., resume uploaded, profile updated, jobs applied).
- **Quick Action Center**: Fast access to resume re-scans, career reports, and job exploration.

### 📑 5. Downloadable & Dynamic Career Reports
- Generate customizable career audit reports including Profile Summary, Skill Assessment, Market Trends, and Step-by-Step Action Plans.
- Persisted locally and synced with the backend datastore.

### 👤 6. Comprehensive Profile Management
- Manage academic background (University, Degree, Graduation Batch).
- Customize personal portfolio links (GitHub, LinkedIn), target roles, bios, and skill tags.

### 🛡️ 7. Resilient Dual-Mode Operation
- Operates seamlessly with the **FastAPI Python backend** for persistent JSON datastore storage.
- Automatically falls back to client-side localStorage and cached data when running offline or without the backend.

---

## 🏗️ System Architecture

```mermaid
graph TD
    A[Client: React 18 + Vite SPA] -->|Proxy: /api| B[Backend: FastAPI Server :8010]
    A -->|Direct Browser Parsing| C[PDF.js / Mammoth Parser]
    A -->|Client State & Offline Fallback| D[LocalStorage & AppContext]
    B -->|Read / Write| E[JSON Datastore: backend/data/store.json]
    B -->|FastAPI Endpoints| F[Jobs / Recommendations / Reports / Upload API]
```

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: [React 18](https://reactjs.org/)
- **Build Tool**: [Vite 5](https://vitejs.dev/)
- **Routing**: [React Router v6](https://reactrouter.com/)
- **Styling**: [Tailwind CSS 3](https://tailwindcss.com/) + Custom CSS animations
- **Icons**: [Lucide React](https://lucide.dev/)
- **Document Parsing**: [pdfjs-dist](https://mozilla.github.io/pdf.js/) & [mammoth.js](https://github.com/mwilliamson/mammoth.js)
- **HTTP Client**: [Axios](https://axios-http.com/)

### Backend
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/) (Python 3.10+)
- **ASGI Server**: [Uvicorn](https://www.uvicorn.org/) with dynamic port collision avoidance
- **Data Persistence**: File-based JSON store (`backend/data/store.json`)
- **File Handling**: `python-multipart`

---

## 📁 Project Directory Structure

```text
Career_guidance_system/
├── backend/                  # FastAPI Python backend
│   ├── data/                 # Data storage directory
│   │   └── store.json        # Persistent JSON store for jobs, reports & recommendations
│   ├── main.py               # FastAPI application, route handlers & business logic
│   └── run.py                # Server runner with automatic port discovery
├── src/                      # React frontend application
│   ├── components/           # Reusable UI components
│   │   ├── QuickActionCard.jsx
│   │   ├── ReportCard.jsx
│   │   ├── ResumeRequiredState.jsx
│   │   ├── Sidebar.jsx
│   │   ├── StatCard.jsx
│   │   ├── TopNavbar.jsx
│   │   └── UploadResumeModal.jsx
│   ├── layouts/              # App & public layout wrappers
│   │   ├── AppLayout.jsx
│   │   └── PublicLayout.jsx
│   ├── pages/                # Application views & route pages
│   │   ├── AboutPage.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── HomePage.jsx
│   │   ├── JobsPage.jsx
│   │   ├── LoginPage.jsx
│   │   ├── ProfilePage.jsx
│   │   ├── RecommendationsPage.jsx
│   │   └── ReportsPage.jsx
│   ├── services/             # API client, context state & analyzers
│   │   ├── apiClient.js      # Axios instance configuration
│   │   ├── AppContext.jsx    # Global authentication & data state provider
│   │   ├── careerService.js  # Service layer for backend API interaction
│   │   ├── fallbackData.js   # Offline demo datasets
│   │   └── resumeAnalyzer.js # In-browser resume extraction & matching logic
│   ├── App.jsx               # Route definitions and provider wrapper
│   ├── index.css             # Tailwind directives & base styles
│   └── main.jsx              # Application entry point
├── index.html                # HTML entry point
├── package.json              # NPM dependencies and scripts
├── requirements.txt          # Python dependencies
├── tailwind.config.js        # Tailwind CSS styling configuration
├── vite.config.js            # Vite configuration with /api backend proxy
└── README.md                 # Project documentation
```

---

## ⚙️ Prerequisites

Before you begin, ensure you have the following installed on your machine:
- **Node.js**: `v18.0.0` or higher ([Download Node.js](https://nodejs.org/))
- **Python**: `v3.10` or higher ([Download Python](https://www.python.org/))
- **Git**: For version control

---

## 🚀 Installation & Quick Start

### 1. Clone the Repository
```bash
git clone https://github.com/Prashwinachya/Careerguidancesystem.git
cd Career_guidance_system
```

### 2. Set Up the Python Virtual Environment & Backend
```bash
# Create virtual environment
python3 -m venv .venv

# Activate virtual environment
# On macOS / Linux:
source .venv/bin/activate
# On Windows:
# .venv\Scripts\activate

# Install backend dependencies
pip install -r requirements.txt
```

### 3. Install Frontend Dependencies
```bash
npm install
```

---

## 🖥️ Running the Application

### Option A: Run Full Stack (Frontend + Backend Together) — Recommended
Start both the FastAPI backend and the Vite dev server with a single command:
```bash
npm run dev:all
```

- **Frontend Application**: [http://localhost:5173](http://localhost:5173)
- **Backend API**: [http://localhost:8010](http://localhost:8010)
- **Interactive Swagger Docs**: [http://localhost:8010/docs](http://localhost:8010/docs)

---

### Option B: Run Services Individually

**Terminal 1 — Backend:**
```bash
# Ensure virtual environment is activated
npm run server
# or directly:
# python -m backend.run
```

**Terminal 2 — Frontend:**
```bash
npm run dev
```

---

## 📡 API Reference

The backend exposes the following RESTful endpoints:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Health check endpoint |
| `GET` | `/api/recommendations` | Retrieve role recommendation catalog |
| `GET` | `/api/jobs` | Retrieve all available job listings |
| `POST` | `/api/jobs/{job_id}/apply` | Mark a job as applied |
| `POST` | `/api/jobs/{job_id}/save` | Toggle saved status for a job |
| `GET` | `/api/reports` | Retrieve list of generated career reports |
| `POST` | `/api/reports/generate` | Generate a new timestamped career report |
| `POST` | `/api/resume/upload` | Upload resume file for server-side evaluation |

Interactive API documentation is automatically available at **`http://localhost:8010/docs`** when the backend is running.

---

## 🔑 Demo Account & Testing

You can either register a new account on the **Sign In / Sign Up** page or use the pre-configured demo account:

| Field | Value |
| :--- | :--- |
| **Email** | `demo@example.com` |
| **Password** | `password123` |

### Recommended User Flow for Testing:
1. **Sign In**: Log in using the credentials above or register a new user.
2. **Upload Resume**: Navigate to **Dashboard** and click **Upload Resume** (select any `.pdf`, `.docx`, or `.txt` resume).
3. **Inspect Skill Breakdown**: View extracted skills, market readiness score, and missing areas.
4. **Explore Recommendations**: Visit the **Recommendations** tab to view personalized roles matched to your resume.
5. **Explore Jobs**: Visit the **Jobs** page to save or apply to relevant opportunities.
6. **Generate Reports**: Go to the **Reports** tab and click **Generate Report** to generate a career audit report.

---

## 📜 Configuration & Scripts

| Command | Action |
| :--- | :--- |
| `npm run dev` | Starts Vite frontend dev server at `http://localhost:5173` |
| `npm run server` | Starts FastAPI backend server via `.venv` |
| `npm run dev:all` | Runs both backend and frontend concurrently |
| `npm run build` | Compiles production assets into `dist/` |
| `npm run preview` | Serves the production build locally for verification |

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
