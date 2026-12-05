"""
Intelligent Hybrid Career Recommendation Engine & Advanced Skill Gap Analyzer.
Harmonizes:
1. Calibrated Machine Learning Classifier Probabilities
2. Sentence-BERT Dense Semantic Similarity
3. Exact & Semantic Skill Gap Coverage
4. Unsupervised K-Means Persona Alignment
5. Structured Learning Roadmaps, Certifications, and Project Portfolios
"""

from __future__ import annotations

import logging
from typing import Any, Dict, List, Optional, Tuple

import numpy as np

from backend.ml.clustering import CareerClusterEngine
from backend.ml.dataset import (
    CAREER_DOMAINS,
    DOMAIN_SKILL_AFFINITIES,
    SKILL_TAXONOMY_LIST,
)
from backend.ml.models import predict_career_domain
from backend.ml.semantic_matcher import SemanticMatcher
from backend.resume_engine import JOB_PROFILES, SKILL_TAXONOMY

logger = logging.getLogger("cgs_recommendation")

# Comprehensive Career Roles Catalog with detailed learning paths, certifications & projects
CAREER_CATALOG = {
    "AI & Machine Learning": {
        "roles": [
            {
                "id": "ml-engineer",
                "title": "Machine Learning Engineer",
                "category": "AI & Machine Learning",
                "salary": "₹14-28 LPA",
                "companies": ["Google", "Amazon", "NVIDIA", "Microsoft"],
                "required_skills": ["Python", "Machine Learning", "Deep Learning", "PyTorch", "TensorFlow", "Scikit-Learn", "SQL"],
                "preferred_skills": ["Docker", "FastAPI", "NLP", "Computer Vision", "Git", "Linux"],
                "experience_target_months": 6,
                "certifications": [
                    "AWS Certified Machine Learning - Specialty",
                    "DeepLearning.AI Deep Learning Specialization",
                    "TensorFlow Developer Certificate"
                ],
                "roadmap": [
                    {"phase": "Month 1-2: Foundations", "topics": ["Advanced Python & OOP", "Linear Algebra, Calculus & Statistics", "NumPy & Pandas Data Pipelines"], "milestone": "Build automated exploratory data analysis tool"},
                    {"phase": "Month 3-4: Classical ML", "topics": ["Scikit-Learn supervised & unsupervised modeling", "Feature engineering, cross-validation & hyperparameter tuning", "Model serialization & FastAPI deployment"], "milestone": "Deploy predictive ML model with REST API"},
                    {"phase": "Month 5-6: Deep Learning & MLOps", "topics": ["PyTorch Neural Network architectures (CNN, RNN, Transformers)", "Model tracking with MLflow", "Dockerization and cloud inference"], "milestone": "End-to-end multimodal classification or RAG application"}
                ],
                "projects": [
                    {"title": "Production RAG Document Assistant", "description": "Vector database retrieval augmented generation system with LangChain, PyTorch embeddings, and FastAPI backend.", "tech": ["Python", "PyTorch", "FastAPI", "Docker"]},
                    {"title": "Real-time Object Defect Detection", "description": "YOLO / CNN vision pipeline detecting industrial anomalies with 94% precision and <50ms inference latency.", "tech": ["Python", "TensorFlow", "OpenCV", "Flask"]}
                ]
            },
            {
                "id": "nlp-engineer",
                "title": "NLP / LLM Systems Engineer",
                "category": "AI & Machine Learning",
                "salary": "₹15-30 LPA",
                "companies": ["OpenAI", "Anthropic", "Cohere", "Meta"],
                "required_skills": ["Python", "NLP", "Deep Learning", "PyTorch", "Transformers", "Scikit-Learn"],
                "preferred_skills": ["FastAPI", "Docker", "SQL", "Git"],
                "experience_target_months": 6,
                "certifications": ["Hugging Face NLP Specialist", "DeepLearning.AI Generative AI for Everyone"],
                "roadmap": [
                    {"phase": "Month 1-2", "topics": ["Text preprocessing & tokenization", "Word2Vec, GloVe & TF-IDF", "RNNs & LSTMs in PyTorch"], "milestone": "Sentiment analysis engine"},
                    {"phase": "Month 3-4", "topics": ["Transformer architecture (Attention is All You Need)", "BERT fine-tuning", "Sentence-Transformers"], "milestone": "Domain-specific semantic search engine"},
                    {"phase": "Month 5-6", "topics": ["LoRA / QLoRA parameter-efficient fine-tuning", "vLLM serving", "Agentic orchestration"], "milestone": "Custom enterprise fine-tuned LLM assistant"}
                ],
                "projects": [
                    {"title": "Autonomous Multi-agent Research Bot", "description": "LangGraph multi-agent reasoning system with tool use and citation synthesis.", "tech": ["Python", "PyTorch", "FastAPI"]}
                ]
            }
        ]
    },
    "Data Science & Analytics": {
        "roles": [
            {
                "id": "data-scientist",
                "title": "Data Scientist",
                "category": "Data Science & Analytics",
                "salary": "₹12-25 LPA",
                "companies": ["Amazon", "Fractal", "Tiger Analytics", "Flipkart"],
                "required_skills": ["Python", "SQL", "Pandas", "NumPy", "Scikit-Learn", "Machine Learning"],
                "preferred_skills": ["Power BI", "Tableau", "PostgreSQL", "Statistics", "Git"],
                "experience_target_months": 0,
                "certifications": [
                    "IBM Data Science Professional Certificate",
                    "Microsoft Certified: Azure Data Scientist Associate",
                    "Google Advanced Data Analytics"
                ],
                "roadmap": [
                    {"phase": "Month 1-2: Core Analytics", "topics": ["Advanced SQL (Window Functions, CTEs)", "Pandas data wrangling", "Statistical inference & hypothesis testing"], "milestone": "Complex SQL analytical dashboard"},
                    {"phase": "Month 3-4: Applied Modeling", "topics": ["Predictive modeling with Scikit-Learn", "Feature selection & dimensionality reduction (PCA)", "A/B testing methodology"], "milestone": "Customer churn prediction engine with live dashboard"},
                    {"phase": "Month 5-6: Business Impact & Storytelling", "topics": ["Interactive dashboards with Power BI / Streamlit", "Executive presentations", "Model deployment"], "milestone": "End-to-end executive sales forecasting platform"}
                ],
                "projects": [
                    {"title": "Customer Lifetime Value (LTV) Prediction", "description": "Gradient boosting regressor analyzing 200,000 transaction records with Cohort analysis and automated reporting.", "tech": ["Python", "Pandas", "SQL", "Power BI"]}
                ]
            },
            {
                "id": "data-analyst",
                "title": "Business Intelligence & Data Analyst",
                "category": "Data Science & Analytics",
                "salary": "₹7-16 LPA",
                "companies": ["Deloitte", "Mu Sigma", "EY", "Accenture"],
                "required_skills": ["SQL", "Power BI", "Tableau", "Pandas", "Python"],
                "preferred_skills": ["PostgreSQL", "Excel", "Data Visualization", "Git"],
                "experience_target_months": 0,
                "certifications": ["Microsoft Certified: Power BI Data Analyst Associate (PL-300)", "Google Data Analytics Certificate"],
                "roadmap": [
                    {"phase": "Month 1-2", "topics": ["SQL querying & database modeling", "Advanced Excel (Pivot, VLOOKUP, Power Query)"], "milestone": "Automated reporting workbook"},
                    {"phase": "Month 3-4", "topics": ["Power BI DAX formulas & data modeling", "Tableau interactive storytelling"], "milestone": "Executive performance BI dashboard"},
                    {"phase": "Month 5-6", "topics": ["Python automation scripts", "Storytelling with business KPIs"], "milestone": "Full corporate BI case study"}
                ],
                "projects": [
                    {"title": "Global Supply Chain Operations Dashboard", "description": "Power BI dashboard tracking KPI variances, stock turnover, and vendor reliability across 12 countries.", "tech": ["SQL", "Power BI", "Python"]}
                ]
            }
        ]
    },
    "Frontend & Web Engineering": {
        "roles": [
            {
                "id": "frontend-dev",
                "title": "Frontend Engineer",
                "category": "Frontend & Web Engineering",
                "salary": "₹8-20 LPA",
                "companies": ["Microsoft", "Razorpay", "Swiggy", "CRED"],
                "required_skills": ["JavaScript", "TypeScript", "React", "HTML5", "CSS3", "Tailwind CSS"],
                "preferred_skills": ["Next.js", "Redux", "REST API", "Git", "Vue.js"],
                "experience_target_months": 0,
                "certifications": ["Meta Front-End Developer Professional Certificate", "React Certified Developer"],
                "roadmap": [
                    {"phase": "Month 1-2: Core Modern Web", "topics": ["Modern ES6+ JavaScript & TypeScript syntax", "Semantic HTML5, CSS Grid/Flexbox, Tailwind CSS", "DOM manipulation & event loops"], "milestone": "Pixel-perfect accessible responsive UI clone"},
                    {"phase": "Month 3-4: Component Engineering", "topics": ["React 18 hooks & custom hooks", "State management (Zustand, Redux Toolkit)", "API integration & caching (TanStack Query)"], "milestone": "Real-time collaborative dashboard application"},
                    {"phase": "Month 5-6: Production Architecture", "topics": ["Next.js App Router (SSR, SSG, Server Actions)", "Web Vitals optimization (LCP, INP, CLS)", "Automated testing with Vitest & Playwright"], "milestone": "Full-stack Next.js production e-commerce platform"}
                ],
                "projects": [
                    {"title": "High-Performance SaaS Dashboard", "description": "Modular React + TypeScript UI featuring drag-and-drop widgets, dark mode, 99 Lighthouse performance, and sub-100ms response.", "tech": ["React", "TypeScript", "Tailwind CSS", "Next.js"]}
                ]
            }
        ]
    },
    "Backend & Distributed Systems": {
        "roles": [
            {
                "id": "backend-dev",
                "title": "Backend Systems Engineer",
                "category": "Backend & Distributed Systems",
                "salary": "₹11-24 LPA",
                "companies": ["Uber", "Zomato", "Goldman Sachs", "Infosys"],
                "required_skills": ["Java", "Spring Boot", "Python", "SQL", "PostgreSQL", "REST API"],
                "preferred_skills": ["Docker", "Redis", "Microservices", "System Design", "Go", "Git"],
                "experience_target_months": 0,
                "certifications": ["Oracle Certified Professional: Java SE Developer", "AWS Certified Developer - Associate"],
                "roadmap": [
                    {"phase": "Month 1-2: Server Fundamentals", "topics": ["Java / Go / Python OOP & concurrency", "Relational database schema design & indexing (PostgreSQL)", "RESTful API standards & authentication (JWT, OAuth)"], "milestone": "Secure multi-tenant CRUD backend"},
                    {"phase": "Month 3-4: Scalability & Performance", "topics": ["In-memory caching with Redis", "Asynchronous messaging with RabbitMQ / Kafka", "Database query optimization & transaction isolation"], "milestone": "High-throughput ticket reservation engine"},
                    {"phase": "Month 5-6: Microservices & Cloud", "topics": ["Microservices architecture & API Gateways", "System design (Load balancers, sharding, CAP theorem)", "Docker containerization & CI/CD deployment"], "milestone": "Distributed e-commerce microservices platform"}
                ],
                "projects": [
                    {"title": "Distributed Financial Transaction Gateway", "description": "Spring Boot / PostgreSQL microservice handling 10,000 concurrent transactions with idempotency, distributed locking, and audit trails.", "tech": ["Java", "Spring Boot", "PostgreSQL", "Redis", "Docker"]}
                ]
            }
        ]
    },
    "Cloud & DevOps Engineering": {
        "roles": [
            {
                "id": "devops-engineer",
                "title": "Cloud & DevOps Engineer",
                "category": "Cloud & DevOps Engineering",
                "salary": "₹12-26 LPA",
                "companies": ["Atlassian", "Infosys", "Cisco", "TCS"],
                "required_skills": ["Docker", "Kubernetes", "AWS", "Linux", "CI/CD", "Git"],
                "preferred_skills": ["Terraform", "Bash", "Python", "Microservices", "Azure"],
                "experience_target_months": 0,
                "certifications": ["AWS Certified Solutions Architect - Associate", "Certified Kubernetes Administrator (CKA)", "HashiCorp Certified: Terraform Associate"],
                "roadmap": [
                    {"phase": "Month 1-2: Systems & Scripting", "topics": ["Linux system administration & networking", "Bash shell scripting & automation", "Git workflows & branch protection"], "milestone": "Automated Linux backup and server health monitor"},
                    {"phase": "Month 3-4: Containerization & CI/CD", "topics": ["Multi-stage Docker builds", "Kubernetes pods, services, ingress & deployments", "Automated pipelines with GitHub Actions / GitLab CI"], "milestone": "Zero-downtime automated deployment pipeline"},
                    {"phase": "Month 5-6: Infrastructure as Code & Cloud", "topics": ["AWS core services (VPC, ECS, EKS, IAM, S3)", "Terraform IaC state management", "Prometheus & Grafana observability"], "milestone": "Complete multi-region cloud infrastructure provisioned via Terraform"}
                ],
                "projects": [
                    {"title": "Automated Multi-Environment Kubernetes Cluster", "description": "GitOps automated cluster deployment using ArgoCD, Helm, Terraform, and GitHub Actions with Prometheus monitoring.", "tech": ["Kubernetes", "Docker", "AWS", "Terraform", "CI/CD"]}
                ]
            }
        ]
    },
    "Cybersecurity & Infrastructure": {
        "roles": [
            {
                "id": "cybersecurity-analyst",
                "title": "Cybersecurity & Security Operations Analyst",
                "category": "Cybersecurity & Infrastructure",
                "salary": "₹10-22 LPA",
                "companies": ["CrowdStrike", "Palo Alto Networks", "Wipro", "EY"],
                "required_skills": ["Cyber Security", "Computer Networks", "Linux", "Operating Systems", "Bash"],
                "preferred_skills": ["Penetration Testing", "Python", "Docker", "Git", "SQL"],
                "experience_target_months": 0,
                "certifications": ["CompTIA Security+", "Certified Ethical Hacker (CEH)", "Cisco Certified CyberOps Associate"],
                "roadmap": [
                    {"phase": "Month 1-2: Security Basics", "topics": ["TCP/IP protocol suite, firewalls, DNS & TLS", "Linux security auditing & user privileges", "Cryptography principles (AES, RSA, Hashing)"], "milestone": "Network traffic packet inspection report"},
                    {"phase": "Month 3-4: Threat Hunting & SIEM", "topics": ["SOC incident response workflows", "Log analysis with Splunk / ELK", "Vulnerability scanning with Nessus / Nmap"], "milestone": "Simulated brute-force detection and automated alerting"},
                    {"phase": "Month 5-6: Offensive & Cloud Security", "topics": ["OWASP Top 10 web vulnerabilities", "Basic penetration testing with Burp Suite & Metasploit", "Cloud IAM hardening"], "milestone": "Comprehensive enterprise security audit and remediation report"}
                ],
                "projects": [
                    {"title": "Automated Vulnerability Scanner & Threat Logger", "description": "Python + Bash security tool automating port scanning, SSL validation, and NIST CVE vulnerability matching.", "tech": ["Python", "Linux", "Computer Networks", "Cyber Security"]}
                ]
            }
        ]
    }
}


class IntelligentRecommendationEngine:
    """
    Hybrid recommendation engine fusing machine learning classification,
    dense semantic embeddings, skill gap analysis, and cluster persona matching.
    """

    def __init__(self):
        self.semantic_matcher = SemanticMatcher()
        self.cluster_engine = CareerClusterEngine()

    def generate_comprehensive_recommendations(
        self,
        student_profile: Dict[str, Any],
        model_key: str = "random_forest",
        top_k: int = 5,
    ) -> Dict[str, Any]:
        """
        Master recommendation pipeline:
        1. Predicts primary domain using ML algorithm with calibrated probabilities
        2. Assigns student to unsupervised K-Means career persona
        3. Scores all specific roles using a transparent hybrid formulation:
           Recommendation Score = 0.35 * ML_Domain_Prob + 0.30 * SBERT_Semantic + 0.20 * Skill_Coverage + 0.15 * Project_Exp_Fit
        4. Performs detailed skill gap analysis
        5. Attaches personalized learning roadmaps, certifications, and project recommendations
        6. Assesses placement readiness score
        """
        student_skills = student_profile.get("skills", [])
        if not isinstance(student_skills, list):
            student_skills = [s.strip() for s in str(student_skills).split(";") if s.strip()]

        # 1. Machine Learning Career Prediction
        ml_result = predict_career_domain(student_profile, model_key=model_key)
        domain_probabilities = ml_result["probabilities"]
        top_predicted_domain = ml_result["predicted_domain"]

        # 2. Cluster Persona Assignment
        cluster_assignment = self.cluster_engine.assign_student_cluster(student_profile)

        # 3. Flatten all candidate roles across domains
        candidate_roles = []
        for domain, domain_data in CAREER_CATALOG.items():
            domain_ml_prob = domain_probabilities.get(domain, 10.0)
            for role_def in domain_data["roles"]:
                # Evaluate role match
                evaluation = self._evaluate_single_role(
                    student_profile=student_profile,
                    student_skills=student_skills,
                    role_def=role_def,
                    domain_ml_prob=domain_ml_prob,
                )
                candidate_roles.append(evaluation)

        # Sort candidate roles descending by composite recommendation score
        candidate_roles.sort(key=lambda r: r["recommendation_score"], reverse=True)
        top_recommendations = candidate_roles[:top_k]

        # 4. Overall Job Readiness Assessment (0-100)
        readiness_data = self._calculate_job_readiness(student_profile, top_recommendations[0])

        return {
            "model_used": ml_result["model_name"],
            "top_predicted_domain": top_predicted_domain,
            "prediction_confidence_percent": ml_result["confidence_percent"],
            "domain_probabilities": domain_probabilities,
            "cluster_persona": cluster_assignment,
            "job_readiness": readiness_data,
            "recommendations": top_recommendations,
            "summary_explanation": (
                f"Based on your profile with {len(student_skills)} technical skills, the {ml_result['model_name']} "
                f"predicted '{top_predicted_domain}' with {ml_result['confidence_percent']}% confidence. "
                f"Your top matching role is '{top_recommendations[0]['role_title']}' "
                f"with a hybrid recommendation score of {top_recommendations[0]['recommendation_score']}%."
            ),
        }

    def _evaluate_single_role(
        self,
        student_profile: Dict[str, Any],
        student_skills: List[str],
        role_def: Dict[str, Any],
        domain_ml_prob: float,
    ) -> Dict[str, Any]:
        """
        Evaluates a specific career role against the student profile using
        mathematically grounded, transparent components.
        """
        required_skills = role_def["required_skills"]
        preferred_skills = role_def["preferred_skills"]
        all_target_skills = required_skills + preferred_skills

        student_lower = {s.lower() for s in student_skills}

        # 1. Exact Skill Match
        matched_required = [s for s in required_skills if s.lower() in student_lower]
        missing_required = [s for s in required_skills if s.lower() not in student_lower]
        matched_preferred = [s for s in preferred_skills if s.lower() in student_lower]
        missing_preferred = [s for s in preferred_skills if s.lower() not in student_lower]

        exact_req_pct = (len(matched_required) / max(1, len(required_skills))) * 100.0
        exact_pref_pct = (len(matched_preferred) / max(1, len(preferred_skills))) * 100.0 if preferred_skills else 100.0
        skill_coverage_score = round((exact_req_pct * 0.75) + (exact_pref_pct * 0.25), 1)

        # 2. Semantic Matching via Sentence-BERT
        role_desc = f"{role_def['title']}. Required competencies: {', '.join(required_skills)}. Preferred: {', '.join(preferred_skills)}"
        student_summary = f"Student with skills: {', '.join(student_skills)}. CGPA: {student_profile.get('cgpa', 7.5)}. Experience: {student_profile.get('experience_months', 0)} months."
        
        sem_res = self.semantic_matcher.compare_matching_techniques(
            resume_text=student_summary,
            student_skills=student_skills,
            job_title=role_def["title"],
            job_description=role_desc,
            required_skills=required_skills,
        )
        sbert_sim_score = sem_res["sbert_semantic_percent"]
        transferable_skills = sem_res["transferable_skills"]

        # 3. Project & Experience Fit (0-100)
        proj_count = float(student_profile.get("project_count", 2))
        exp_months = float(student_profile.get("experience_months", 0))
        target_exp = float(role_def.get("experience_target_months", 0))
        
        proj_pts = min(60.0, proj_count * 20.0)
        exp_pts = 40.0 if exp_months >= target_exp else max(15.0, (exp_months / max(1.0, target_exp)) * 40.0)
        project_exp_score = round(proj_pts + exp_pts, 1)

        # 4. Transparent Hybrid Score
        # 35% ML Domain Probability + 30% Sentence-BERT Semantic + 20% Skill Coverage + 15% Project/Experience
        hybrid_raw = (
            (domain_ml_prob * 0.35)
            + (sbert_sim_score * 0.30)
            + (skill_coverage_score * 0.20)
            + (project_exp_score * 0.15)
        )
        recommendation_score = round(float(np.clip(hybrid_raw, 25.0, 98.0)), 1)

        # Categorize missing skills with priority
        prioritized_gaps = []
        for s in missing_required:
            prioritized_gaps.append({
                "skill": s,
                "importance": "Critical Prerequisite",
                "recommended_learning_weeks": 3,
            })
        for s in missing_preferred[:3]:
            prioritized_gaps.append({
                "skill": s,
                "importance": "Preferred Competency",
                "recommended_learning_weeks": 2,
            })

        return {
            "role_id": role_def["id"],
            "role_title": role_def["title"],
            "category": role_def["category"],
            "salary_range": role_def["salary"],
            "top_companies": role_def["companies"],
            "recommendation_score": recommendation_score,
            "score_breakdown": {
                "ml_domain_confidence": round(domain_ml_prob, 1),
                "semantic_sbert_similarity": sbert_sim_score,
                "skill_coverage": skill_coverage_score,
                "project_experience_fit": project_exp_score,
            },
            "matched_skills": matched_required + matched_preferred,
            "partially_matched_skills": [t["target_skill"] for t in transferable_skills],
            "transferable_skill_pairs": transferable_skills,
            "missing_skills": missing_required + missing_preferred[:2],
            "prioritized_gaps": prioritized_gaps,
            "certifications": role_def["certifications"],
            "learning_roadmap": role_def["roadmap"],
            "suggested_projects": role_def["projects"],
        }

    def _calculate_job_readiness(
        self, student_profile: Dict[str, Any], top_role: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Evaluates comprehensive multi-factor Job Readiness score (0 - 100)
        and categorizes student placement stage.
        """
        cgpa = float(student_profile.get("cgpa", 7.5))
        skills_count = len(student_profile.get("skills", []))
        project_count = float(student_profile.get("project_count", 2))
        ats_score = float(student_profile.get("ats_quality_score", 70))
        role_fit = top_role["recommendation_score"]

        # Weighted calculation
        composite_readiness = round(
            (role_fit * 0.35)
            + (ats_score * 0.25)
            + (min(100.0, skills_count * 7.0) * 0.20)
            + (min(100.0, (cgpa / 10.0) * 100.0) * 0.10)
            + (min(100.0, project_count * 25.0) * 0.10)
        )
        composite_readiness = max(30, min(97, composite_readiness))

        if composite_readiness >= 85:
            tier = "Interview & Placement Ready"
            advice = "Your profile is competitive for Tier-1 placements. Focus on LeetCode Mediums and system design mock interviews."
        elif composite_readiness >= 70:
            tier = "Emerging Competency"
            advice = "Strong technical foundation. Build one comprehensive capstone project and obtain one recognized certification to cross into top tier."
        else:
            tier = "Foundational Preparation Needed"
            advice = "Focus on core prerequisites, expand your technical skill depth, and add 2 demonstrated projects with live GitHub links."

        return {
            "readiness_score": composite_readiness,
            "readiness_tier": tier,
            "strategic_advice": advice,
            "metrics": {
                "role_fit": round(role_fit),
                "ats_resume_strength": round(ats_score),
                "skill_breadth": min(100, skills_count * 7),
                "academic_standing": round((cgpa / 10.0) * 100),
                "project_portfolio": min(100, int(project_count * 25)),
            },
        }


if __name__ == "__main__":
    engine = IntelligentRecommendationEngine()
    sample_student = {
        "skills": ["Python", "SQL", "Pandas", "NumPy", "Scikit-Learn", "FastAPI", "Git"],
        "cgpa": 8.6,
        "experience_months": 6,
        "project_count": 3,
        "certifications_count": 2,
        "ats_quality_score": 82,
    }
    recs = engine.generate_comprehensive_recommendations(sample_student, model_key="random_forest")
    print("\n🎯 HYBRID RECOMMENDATIONS RESULT:")
    print("Top Predicted Domain:", recs["top_predicted_domain"], f"({recs['prediction_confidence_percent']}%)")
    print("Cluster Persona:", recs["cluster_persona"]["persona_title"])
    print("Job Readiness:", recs["job_readiness"]["readiness_score"], "% -", recs["job_readiness"]["readiness_tier"])
    print("\nTop 3 Recommended Roles:")
    for idx, r in enumerate(recs["recommendations"][:3], 1):
        print(f"  {idx}. {r['role_title']} ({r['recommendation_score']}%)")
        print(f"     ML: {r['score_breakdown']['ml_domain_confidence']}%, SBERT: {r['score_breakdown']['semantic_sbert_similarity']}%, Coverage: {r['score_breakdown']['skill_coverage']}%")
        print(f"     Missing: {r['missing_skills']}")

