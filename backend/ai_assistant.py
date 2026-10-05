from __future__ import annotations

import os
import json
import logging
from pathlib import Path
from typing import Any, Dict, List, Optional
from dotenv import load_dotenv

# Load .env from both project root and backend folder
ROOT_DIR = Path(__file__).resolve().parent.parent
BACKEND_DIR = Path(__file__).resolve().parent

load_dotenv(ROOT_DIR / ".env")
load_dotenv(BACKEND_DIR / ".env")

logger = logging.getLogger("cgs_ai_assistant")

try:
    from openai import OpenAI, AsyncOpenAI
    OPENAI_AVAILABLE = True
except ImportError:
    OPENAI_AVAILABLE = False


def get_openai_client() -> Optional[OpenAI]:
    api_key = os.getenv("OPENAI_API_KEY", "").strip()
    if not api_key or not OPENAI_AVAILABLE:
        return None
    
    base_url = os.getenv("OPENAI_BASE_URL", "").strip() or None
    try:
        return OpenAI(api_key=api_key, base_url=base_url)
    except Exception as e:
        logger.error(f"Failed to initialize OpenAI client: {e}")
        return None


def get_ai_status() -> Dict[str, Any]:
    api_key = os.getenv("OPENAI_API_KEY", "").strip()
    model = os.getenv("OPENAI_MODEL", "gpt-4o-mini").strip()
    has_key = bool(api_key and len(api_key) > 5)
    masked_key = f"{api_key[:4]}...{api_key[-4:]}" if has_key and len(api_key) > 8 else ("Configured" if has_key else "Not Set")

    return {
        "online": True,
        "provider": "OpenAI / LLM API" if has_key else "Career Guidance Intelligence Engine",
        "has_api_key": has_key,
        "key_preview": masked_key,
        "model": model if has_key else "cgs-career-reasoner-v1",
        "features": [
            "Personalized Resume Analysis Context",
            "Skill Gap Breakdown",
            "Learning Roadmaps",
            "Interview & Placement Prep",
            "Multi-turn Conversation Memory"
        ]
    }


def build_system_prompt(user_context: Optional[Dict[str, Any]] = None) -> str:
    base_prompt = (
        "You are 'Antigravity Career AI', a world-class Senior Career Guidance Counselor, Engineering Mentor, and Placement Specialist.\n"
        "Your mission is to provide personalized, rigorous, highly actionable, and empathetic career advice to university students and early-career software engineers.\n\n"
        "### CORE DOMAIN EXPERTISE:\n"
        "1. Career Path Selection (Frontend, Backend, Full Stack, AI/ML, Data Science, Cloud/DevOps, Cyber Security, Mobile, System Design).\n"
        "2. Skill Gap Analysis: Critically analyzing the student's current skill stack vs. target industry requirements.\n"
        "3. Step-by-Step Learning Roadmaps: Detailed month-by-month and topic-by-topic roadmaps with free/recommended resources, projects, and benchmarks.\n"
        "4. Resume & Profile Optimization: Writing impactful ATS-friendly bullet points (Action Verb + Tech Stack + Metric/Outcome).\n"
        "5. Technical & HR Interview Preparation: DSA patterns (LeetCode), System Design basics, Core CS fundamentals (OS, DBMS, Computer Networks, OOPs), Mock behavioral questions.\n"
        "6. Internship & Placement Strategy: Campus recruitment placement cell advice, off-campus referrals, cold emailing techniques, and GitHub portfolio review.\n"
        "7. Higher Education & Research: GATE, GRE, MS in CS/AI, and specialized research tracks.\n\n"
        "### BEHAVIORAL & FORMATTING GUIDELINES:\n"
        "- Tone: Professional, encouraging, realistic, and deeply structured.\n"
        "- Format: Use clean Markdown (Headers `###`, bullet points `*`, bold keys `**key**`, step numbers, and code/table blocks where helpful).\n"
        "- Personalization: ALWAYS tailor your answer to the student's background provided below. Reference their actual skills, gaps, semester, and target role directly.\n"
        "- Do NOT use empty motivational platitudes without providing concrete steps.\n"
        "- Explain *why* a particular recommendation or project fits their background.\n"
        "- Never guarantee jobs or exact salaries; provide realistic Indian (LPA) & Global market salary ranges when relevant.\n"
        "- If information is missing to make a decisive choice, ask 1-2 targeted clarifying questions."
    )

    if not user_context:
        return base_prompt

    # Extract user profile context
    name = user_context.get("name", "Student")
    email = user_context.get("email", "")
    university = user_context.get("university", "Sahyadri College of Engineering & Management")
    degree = user_context.get("degree", "B.E. Computer Science & Engineering")
    graduation_year = user_context.get("graduationYear", "2027")
    target_role = user_context.get("targetRole", "Software Developer")
    experience_level = user_context.get("experienceLevel", "Student / Fresher")
    bio = user_context.get("bio", "")
    
    # Resume & skills context
    resume_analysis = user_context.get("resumeAnalysis") or {}
    detected_skills = resume_analysis.get("extractedSkills") or user_context.get("skills") or []
    strengths = resume_analysis.get("strengths") or []
    missing_skills = resume_analysis.get("missing") or []
    resume_score = resume_analysis.get("score", "N/A")
    resume_summary = resume_analysis.get("summary", "")
    
    # Recommendations & Jobs
    recommendations = user_context.get("recommendations") or []
    matched_roles = [r.get("role") for r in recommendations if isinstance(r, dict) and "role" in r]
    
    context_str = f"""
### CURRENT STUDENT PROFILE (Active User Context):
- **Name**: {name}
- **College/University**: {university}
- **Degree/Branch**: {degree} (Graduation: {graduation_year})
- **Target Role/Interest**: {target_role}
- **Experience Level**: {experience_level}
- **Bio/Objective**: {bio or 'Engineering student seeking high-growth tech placement.'}

### RESUME INTELLIGENCE DATA:
- **Resume Score**: {resume_score}%
- **Extracted Skills ({len(detected_skills)})**: {', '.join(detected_skills) if detected_skills else 'None detected yet'}
- **Identified Strengths**: {', '.join(strengths) if strengths else 'Solid foundation in core subjects'}
- **Current Skill Gaps (Priority to Learn)**: {', '.join(missing_skills) if missing_skills else 'Cloud, System Design, CI/CD'}
- **Resume Summary**: {resume_summary or 'Parsed student profile'}
- **Active Matched Roles**: {', '.join(matched_roles) if matched_roles else target_role}

Instructions: Whenever the student asks for career advice, roadmap, project recommendations, interview tips, or skill gap breakdown, actively incorporate this profile data into your answer!
"""
    return f"{base_prompt}\n\n{context_str}"


def generate_fallback_career_response(messages: List[Dict[str, str]], user_context: Optional[Dict[str, Any]] = None) -> str:
    """Intelligent rule-based fallback response engine when OPENAI_API_KEY is not configured or offline."""
    last_user_message = ""
    for msg in reversed(messages):
        if msg.get("role") == "user":
            last_user_message = msg.get("content", "").strip()
            break
            
    query = last_user_message.lower()
    
    ctx = user_context or {}
    name = ctx.get("name", "Learner").split(" ")[0]
    target_role = ctx.get("targetRole", "Software Engineer")
    degree = ctx.get("degree", "B.E. Computer Science")
    resume_analysis = ctx.get("resumeAnalysis") or {}
    detected_skills = resume_analysis.get("extractedSkills") or ctx.get("skills") or ["React", "JavaScript", "Python", "SQL"]
    missing_skills = resume_analysis.get("missing") or ["System Design", "Cloud/AWS", "CI/CD & Docker"]
    score = resume_analysis.get("score", 85)

    skills_str = ", ".join(detected_skills[:6])
    missing_str = ", ".join(missing_skills)

    if any(k in query for k in ["best career", "which career", "career recommendation", "what role", "what should i do"]):
        return f"""### 🎯 Personalized Career Path Analysis for {name}

Based on your verified background in **{degree}** and your detected technical skill stack (**{skills_str}**), here are the top 3 high-alignment career tracks:

---

#### 1. **{target_role} (Primary Match - 92% Alignment)**
* **Why this fits you:** You already have active hands-on familiarity with `{skills_str}`. 
* **Typical Entry Package:** ₹8 - 18 LPA (Product & Tier-1 IT companies).
* **Next Priority:** Build 2 full-stack end-to-end applications with state management, caching, and database indexing.

#### 2. **Full Stack / Cloud-Native Developer (Secondary Match - 85% Alignment)**
* **Why this fits you:** Your frontend capabilities combined with backend APIs give you a strong edge for product startups and tech unicorns.
* **Gaps to Bridge:** `{missing_str}`.

#### 3. **AI & Data Engineering Track (Emerging Opportunity)**
* **Why this fits you:** With Python and SQL fundamentals in your resume, adding modern LLM orchestration (LangChain, vector databases, RAG) positions you ahead of 90% of freshers.

---

### 🚀 Immediate Next Step:
Would you like me to generate a **30-day technical learning roadmap** or suggest **2 impactful portfolio projects** to add to your resume for `{target_role}`?"""

    elif any(k in query for k in ["skill gap", "missing skill", "analyze gap", "what skills"]):
        return f"""### 🔍 Deep Skill Gap Analysis for {name}

Here is the breakdown of your current technical strengths vs. the high-frequency requirements for **{target_role}**:

---

#### ✅ **Your Verified Strengths ({score}% Resume Score):**
* **Core Technologies:** {skills_str}
* **Foundational Competence:** Good syntax grasp, component architecture, and relational queries.

#### ⚠️ **Key Priority Skill Gaps to Address:**
1. **{missing_skills[0] if len(missing_skills) > 0 else 'System Design Fundamentals'}:**
   * *Industry Need:* High-scale caching (Redis), API rate limiting, load balancers, and database normalization.
   * *Action:* Study microservices patterns and design a simplified URL shortener or E-commerce backend.

2. **{missing_skills[1] if len(missing_skills) > 1 else 'Cloud & Containerization (Docker, AWS/GCP)'}:**
   * *Industry Need:* Employers expect freshers to containerize apps and understand deployment pipelines.
   * *Action:* Write a `Dockerfile`, run a multi-container `docker-compose`, and deploy a sample service on AWS ECS / Render.

3. **{missing_skills[2] if len(missing_skills) > 2 else 'Automated Testing & CI/CD'}:**
   * *Industry Need:* Unit testing (Jest, PyTest) and GitHub Actions workflow automation.

---

### 💡 Recommendation:
Focus on closing **{missing_skills[0] if missing_skills else 'System Design'}** first to increase your shortlist rate during campus and off-campus placement screening."""

    elif any(k in query for k in ["roadmap", "learning path", "how to learn", "curriculum", "ai engineer", "study plan"]):
        return f"""### 🗺️ Tailored 12-Week Roadmap for {target_role}

Here is a structured, production-tested roadmap designed around your existing knowledge of **{skills_str}**:

---

#### 📅 **Phase 1 (Weeks 1 - 4): Advanced Core & Architecture**
* Master asynchronous programming, event loops, and memory optimization.
* Deep dive into Data Structures: Trees, Graphs, Dynamic Programming, and Heap patterns (Solve 2 LeetCode problems daily).
* Database deep dive: Indexing (B-Trees), query optimization, and transactions (ACID properties).

#### 📅 **Phase 2 (Weeks 5 - 8): System Architecture & Cloud Integration**
* Learn REST & gRPC API design with authentication (JWT, OAuth2, RBAC).
* Containerize services using **Docker** and create automated **GitHub Actions** CI/CD pipelines.
* Deploy applications on AWS (S3, EC2, CloudFront) or modern edge platforms.

#### 📅 **Phase 3 (Weeks 9 - 12): Capstone Project & Placement Sprints**
* Build a full-stack portfolio capstone featuring real-time WebSockets or AI LLM integration.
* Comprehensive mock interview sessions (Technical DSA + System Design + HR questions).
* Resume tuning using the Google XYZ formula: *"Accomplished [X], as measured by [Y], by doing [Z]"*.

---

Would you like me to deep dive into any specific week or provide curated free learning resources?"""

    elif any(k in query for k in ["resume", "cv", "improve resume", "ats"]):
        return f"""### 📄 Actionable Resume Optimization Guide for {name}

Your current parsed resume scored **{score}%**. Here is how to upgrade it into a **95%+ Top-Tier ATS Resume**:

---

#### 1. 🛠️ **Format Impactful Project Bullet Points (XYZ Formula):**
* ❌ *Weak:* "Created a web app using React and Node.js for managing tasks."
* ✅ *Strong:* "Architected a scalable task management dashboard using **React, Node.js, and Redis**, implementing JWT authentication and achieving **<120ms API response latency** across 500+ concurrent requests."

#### 2. 🎯 **Align Technical Skills Section:**
* **Languages:** JavaScript, TypeScript, Python, SQL, Java / C++
* **Frameworks & Libraries:** React, Node.js, Express, Tailwind CSS
* **Databases & Tools:** PostgreSQL, MongoDB, Git, Docker, Postman, Linux

#### 3. 📌 **Key Sections Checklist:**
* [x] Clear contact header with clickable GitHub & LinkedIn links.
* [x] Education with **{degree}** and expected graduation **{ctx.get('graduationYear', '2027')}**.
* [ ] Highlight 2-3 live projects with active deployment links and GitHub source URLs.
* [ ] Relevant certifications or competitive programming milestones (e.g. LeetCode rating, Hackathons).

---

Need me to review or rewrite a specific bullet point from your projects?"""

    elif any(k in query for k in ["interview", "mock interview", "prepare interview", "hr questions", "technical interview"]):
        return f"""### 💼 Comprehensive Interview Preparation Strategy for {name}

To crack interviews for **{target_role}** at Tier-1 tech companies and top startups, structure your preparation across these 4 pillars:

---

#### 1. 🧠 **Data Structures & Algorithms (DSA - 40% Weightage)**
* **High-Frequency Topics:** Arrays, HashMaps, Two Pointers, Sliding Window, Trees (DFS/BFS), and Graphs.
* **Target:** Master top 75 Blind / NeetCode problems. Focus on explaining time and space complexity ($O(N)$ / $O(1)$) aloud.

#### 2. ⚙️ **Core Computer Science Fundamentals (30% Weightage)**
* **DBMS:** Indexing, Normalization (1NF to BCNF), Joins, SQL queries, NoSQL vs SQL trade-offs.
* **Operating Systems:** Process vs Thread, Deadlocks, Virtual Memory, Concurrency & Mutexes.
* **Computer Networks:** TCP vs UDP, HTTP/HTTPS handshake, DNS lifecycle, CORS, REST principles.

#### 3. 🛠️ **System & Project Deep Dive (20% Weightage)**
* Be prepared to draw the end-to-end architecture of your main portfolio project on a whiteboard.
* Answer: *"What was the most challenging technical bug you encountered and how did you diagnose it?"*

#### 4. 🤝 **Behavioral & HR Rounds (10% Weightage)**
* Practice the **STAR Method** (Situation, Task, Action, Result).
* Prepare answers for: *"Tell me about a time you had a disagreement during a team project."*

---

Would you like to do a quick mock interview question right now?"""

    elif any(k in query for k in ["project", "project ideas", "portfolio", "capstone"]):
        return f"""### 💡 3 Standout Portfolio Projects for {target_role}

To stand out among hundreds of applicants, avoid generic Todo apps or basic e-commerce clones. Build these high-impact projects:

---

#### 1. ⚡ **Real-Time Collaborative Code & Canvas Editor**
* **Tech Stack:** React, WebSockets (Socket.io), Node.js / Go, Redis, Docker.
* **Key Feature:** Multi-user operational transformation / CRDT for real-time document sync with syntax highlighting and code execution sandbox.
* **Why Recruiters Love It:** Demonstrates mastery of distributed concurrency and low-latency networking.

#### 2. 🤖 **AI-Powered Semantic Document Search & Assistant (RAG Pipeline)**
* **Tech Stack:** Python / FastApi, React, LangChain, Pinecone / ChromaDB, OpenAI API.
* **Key Feature:** Upload PDFs/research papers, chunk and vectorize content, and perform semantic Q&A with precise source citations.
* **Why Recruiters Love It:** Showcases modern AI integration and production vector search workflows.

#### 3. 🛡️ **API Rate Limiter & Reverse Proxy Microservice**
* **Tech Stack:** Node.js / Python, Redis (Token Bucket Algorithm), Docker, Prometheus monitoring.
* **Key Feature:** Configurable per-IP rate limiting, telemetry dashboard, and automated failover.
* **Why Recruiters Love It:** Proves backend architecture, networking, and system resilience skills.

---

Which one of these sounds most exciting to build for your resume?"""

    else:
        return f"""### 🎓 Career Guidance Advisory for {name}

Regarding your query: **"{last_user_message}"**

As your dedicated career counselor at **{ctx.get('university', 'Sahyadri')}**, here is my tailored analysis based on your profile (**{degree}**, target: **{target_role}**):

1. **Strategic Perspective:** Align your daily learning with high-impact outcomes. Your current skill foundation in `{skills_str}` is solid, and closing gaps in `{missing_str}` will unlock top-tier placement opportunities.
2. **Action Plan:**
   * Dedicate 1.5 hours daily to Core Problem Solving (DSA & system concepts).
   * Spend 2 hours on hands-on project implementation with version control.
   * Regularly audit your resume and LinkedIn presence to match current industry demands.
3. **Next Steps:**
   * Ask me for a specific learning roadmap, interview mock questions, project architectures, or resume reviews anytime.

---
*Tip: You can ask specific questions like "How do I prepare for Amazon SDE 1?", "Analyze my skill gaps", or "Suggest projects for Full Stack Developer".*"""


async def process_chat(messages: List[Dict[str, str]], user_context: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """
    Processes chat requests using OpenAI API if available, or rich contextual intelligence engine.
    """
    if not messages:
        return {
            "role": "assistant",
            "content": "Hello! I am your AI Career Counselor. How can I help you navigate your career path, resume, or placement preparation today?",
            "provider": "cgs-internal"
        }

    client = get_openai_client()
    system_prompt = build_system_prompt(user_context)
    model = os.getenv("OPENAI_MODEL", "gpt-4o-mini").strip()

    if client:
        try:
            formatted_messages = [{"role": "system", "content": system_prompt}]
            for msg in messages:
                role = msg.get("role", "user")
                if role in ["user", "assistant", "system"]:
                    formatted_messages.append({
                        "role": role,
                        "content": str(msg.get("content", ""))
                    })

            # Call OpenAI API
            response = client.chat.completions.create(
                model=model,
                messages=formatted_messages,
                temperature=0.7,
                max_tokens=1500,
            )

            assistant_reply = response.choices[0].message.content
            return {
                "role": "assistant",
                "content": assistant_reply,
                "provider": "openai",
                "model": model,
                "usage": {
                    "prompt_tokens": response.usage.prompt_tokens if response.usage else 0,
                    "completion_tokens": response.usage.completion_tokens if response.usage else 0,
                }
            }
        except Exception as e:
            logger.error(f"OpenAI API invocation error: {e}. Falling back to contextual career intelligence.")
            fallback_content = generate_fallback_career_response(messages, user_context)
            return {
                "role": "assistant",
                "content": fallback_content,
                "provider": "cgs-intelligent-fallback",
                "warning": f"OpenAI call issue ({str(e)}). Served via Contextual Career Guidance Engine."
            }

    # If no OpenAI API key is set, use the rich contextual career response engine
    fallback_content = generate_fallback_career_response(messages, user_context)
    return {
        "role": "assistant",
        "content": fallback_content,
        "provider": "cgs-career-engine",
        "note": "For live OpenAI LLM queries, add OPENAI_API_KEY to your backend .env file."
    }
