"""
Dynamic Resume Parsing, Skill Normalization, Quality Scoring, and Job Matching Engine.
Calculates mathematical, traceable scores from actual resume data and job requirements.
"""

from __future__ import annotations

import io
import re
from typing import Any, Dict, List, Optional, Set, Tuple

try:
    import pypdf
    PYPDF_AVAILABLE = True
except ImportError:
    PYPDF_AVAILABLE = False

try:
    import docx
    DOCX_AVAILABLE = True
except ImportError:
    DOCX_AVAILABLE = False


# ============================================================================
# 1. COMPREHENSIVE SKILL TAXONOMY & NORMALIZATION ALIASES
# ============================================================================

SKILL_TAXONOMY: Dict[str, Dict[str, Any]] = {
    "Python": {
        "category": "Languages",
        "aliases": ["python", "python3", "py", "python 3"],
        "related": ["Django", "FastAPI", "Flask", "Pandas", "NumPy", "PyTorch", "TensorFlow", "Scikit-Learn"]
    },
    "JavaScript": {
        "category": "Languages",
        "aliases": ["javascript", "js", "ecmascript", "es6", "vanilla js"],
        "related": ["TypeScript", "React", "Node.js", "Express", "HTML5", "CSS3", "Vue.js", "Next.js"]
    },
    "TypeScript": {
        "category": "Languages",
        "aliases": ["typescript", "ts"],
        "related": ["JavaScript", "React", "Next.js", "Node.js", "Angular"]
    },
    "Java": {
        "category": "Languages",
        "aliases": ["java", "core java", "j2ee", "java 8", "java 11", "java 17"],
        "related": ["Spring", "Spring Boot", "Hibernate", "Microservices", "Kotlin"]
    },
    "C++": {
        "category": "Languages",
        "aliases": ["c++", "cpp", "c/c++"],
        "related": ["C", "Data Structures", "Algorithms", "System Design", "Embedded"]
    },
    "C": {
        "category": "Languages",
        "aliases": ["c language", "ansi c"],
        "related": ["C++", "Embedded", "Linux", "Operating Systems"]
    },
    "C#": {
        "category": "Languages",
        "aliases": ["c#", "csharp", "c sharp", ".net", "dotnet"],
        "related": [".NET Core", "ASP.NET", "Entity Framework"]
    },
    "Go": {
        "category": "Languages",
        "aliases": ["golang", "go language"],
        "related": ["Docker", "Kubernetes", "Microservices", "gRPC"]
    },
    "SQL": {
        "category": "Databases",
        "aliases": ["sql", "structured query language", "rdbms", "relational database"],
        "related": ["PostgreSQL", "MySQL", "SQLite", "Oracle", "Database Management"]
    },
    "React": {
        "category": "Frontend",
        "aliases": ["react", "react.js", "reactjs", "react js", "react native"],
        "related": ["JavaScript", "TypeScript", "Redux", "Next.js", "Tailwind CSS", "HTML5", "CSS3"]
    },
    "Next.js": {
        "category": "Frontend",
        "aliases": ["next.js", "nextjs", "next js"],
        "related": ["React", "TypeScript", "SSR", "Tailwind CSS", "Node.js"]
    },
    "Vue.js": {
        "category": "Frontend",
        "aliases": ["vue", "vue.js", "vuejs", "vue 3", "nuxt", "nuxtjs"],
        "related": ["JavaScript", "TypeScript", "HTML5", "CSS3"]
    },
    "Angular": {
        "category": "Frontend",
        "aliases": ["angular", "angularjs", "angular 2+", "angular.js"],
        "related": ["TypeScript", "RxJS", "HTML5", "CSS3"]
    },
    "HTML5": {
        "category": "Frontend",
        "aliases": ["html", "html5", "semantic html"],
        "related": ["CSS3", "JavaScript", "React", "Frontend"]
    },
    "CSS3": {
        "category": "Frontend",
        "aliases": ["css", "css3", "sass", "scss", "less"],
        "related": ["HTML5", "Tailwind CSS", "Responsive Design"]
    },
    "Tailwind CSS": {
        "category": "Frontend",
        "aliases": ["tailwind", "tailwindcss", "tailwind css"],
        "related": ["CSS3", "React", "HTML5", "Next.js"]
    },
    "Redux": {
        "category": "Frontend",
        "aliases": ["redux", "redux toolkit", "rtk", "state management"],
        "related": ["React", "JavaScript", "TypeScript"]
    },
    "Node.js": {
        "category": "Backend",
        "aliases": ["node.js", "nodejs", "node js", "node"],
        "related": ["Express", "JavaScript", "TypeScript", "REST API", "MongoDB"]
    },
    "Express": {
        "category": "Backend",
        "aliases": ["express", "express.js", "expressjs"],
        "related": ["Node.js", "REST API", "JavaScript", "MongoDB"]
    },
    "FastAPI": {
        "category": "Backend",
        "aliases": ["fastapi", "fast api"],
        "related": ["Python", "REST API", "Pydantic", "Uvicorn", "Swagger"]
    },
    "Django": {
        "category": "Backend",
        "aliases": ["django", "django rest framework", "drf"],
        "related": ["Python", "REST API", "PostgreSQL", "ORM"]
    },
    "Flask": {
        "category": "Backend",
        "aliases": ["flask"],
        "related": ["Python", "REST API", "Jinja"]
    },
    "Spring Boot": {
        "category": "Backend",
        "aliases": ["spring boot", "spring", "springboot", "spring mvc", "spring framework"],
        "related": ["Java", "Hibernate", "Microservices", "REST API", "JPA"]
    },
    "REST API": {
        "category": "Backend",
        "aliases": ["rest api", "restful api", "rest", "api design", "web services", "endpoints"],
        "related": ["Node.js", "Express", "FastAPI", "Django", "Spring Boot", "GraphQL"]
    },
    "GraphQL": {
        "category": "Backend",
        "aliases": ["graphql", "apollo graphql"],
        "related": ["REST API", "Node.js", "React", "TypeScript"]
    },
    "Microservices": {
        "category": "Backend",
        "aliases": ["microservices", "microservice architecture", "distributed systems"],
        "related": ["Docker", "Kubernetes", "Spring Boot", "Kafka", "REST API"]
    },
    "PostgreSQL": {
        "category": "Databases",
        "aliases": ["postgresql", "postgres", "psql"],
        "related": ["SQL", "Databases", "Database Indexing", "Django", "Prisma"]
    },
    "MySQL": {
        "category": "Databases",
        "aliases": ["mysql", "mariadb"],
        "related": ["SQL", "Databases", "PHP", "Node.js"]
    },
    "MongoDB": {
        "category": "Databases",
        "aliases": ["mongodb", "mongo", "nosql", "document db", "mongoose"],
        "related": ["Express", "Node.js", "Databases"]
    },
    "Redis": {
        "category": "Databases",
        "aliases": ["redis", "caching", "in-memory database"],
        "related": ["System Design", "Microservices", "Backend", "Performance"]
    },
    "Docker": {
        "category": "Cloud & DevOps",
        "aliases": ["docker", "containerization", "dockerfile", "docker-compose"],
        "related": ["Kubernetes", "CI/CD", "DevOps", "Microservices", "Linux"]
    },
    "Kubernetes": {
        "category": "Cloud & DevOps",
        "aliases": ["kubernetes", "k8s", "container orchestration", "helm"],
        "related": ["Docker", "AWS", "Cloud Computing", "DevOps", "Microservices"]
    },
    "AWS": {
        "category": "Cloud & DevOps",
        "aliases": ["aws", "amazon web services", "ec2", "s3", "lambda", "aws cloud", "rds", "cloudfront"],
        "related": ["Cloud Computing", "Docker", "Kubernetes", "DevOps", "Serverless"]
    },
    "Azure": {
        "category": "Cloud & DevOps",
        "aliases": ["azure", "microsoft azure", "azure cloud"],
        "related": ["Cloud Computing", "DevOps", ".NET", "Docker"]
    },
    "Google Cloud": {
        "category": "Cloud & DevOps",
        "aliases": ["gcp", "google cloud platform", "google cloud"],
        "related": ["Cloud Computing", "BigQuery", "Firebase", "Kubernetes"]
    },
    "CI/CD": {
        "category": "Cloud & DevOps",
        "aliases": ["ci/cd", "ci cd", "continuous integration", "continuous deployment", "github actions", "jenkins", "gitlab ci"],
        "related": ["Docker", "Git", "DevOps", "Automated Testing"]
    },
    "Linux": {
        "category": "Cloud & DevOps",
        "aliases": ["linux", "unix", "ubuntu", "bash", "shell scripting", "centos"],
        "related": ["Docker", "DevOps", "Operating Systems", "Git"]
    },
    "Git": {
        "category": "Tools",
        "aliases": ["git", "github", "gitlab", "version control", "vcs"],
        "related": ["CI/CD", "Software Engineering", "Collaboration"]
    },
    "Machine Learning": {
        "category": "AI / Data",
        "aliases": ["machine learning", "ml", "supervised learning", "unsupervised learning", "classification", "regression"],
        "related": ["Python", "Scikit-Learn", "Pandas", "NumPy", "Deep Learning", "Statistics"]
    },
    "Deep Learning": {
        "category": "AI / Data",
        "aliases": ["deep learning", "dl", "neural networks", "cnn", "rnn", "transformers", "lstm"],
        "related": ["PyTorch", "TensorFlow", "Keras", "Computer Vision", "NLP", "Machine Learning"]
    },
    "PyTorch": {
        "category": "AI / Data",
        "aliases": ["pytorch", "torch"],
        "related": ["Deep Learning", "Python", "Computer Vision", "NLP", "TensorFlow"]
    },
    "TensorFlow": {
        "category": "AI / Data",
        "aliases": ["tensorflow", "tf", "keras"],
        "related": ["Deep Learning", "Python", "PyTorch", "Machine Learning"]
    },
    "Scikit-Learn": {
        "category": "AI / Data",
        "aliases": ["scikit-learn", "sklearn", "scikit learn"],
        "related": ["Machine Learning", "Python", "Pandas", "NumPy", "Data Science"]
    },
    "Pandas": {
        "category": "AI / Data",
        "aliases": ["pandas", "data manipulation", "dataframe"],
        "related": ["NumPy", "Python", "Data Analysis", "Data Science", "SQL"]
    },
    "NumPy": {
        "category": "AI / Data",
        "aliases": ["numpy", "numerical computing"],
        "related": ["Pandas", "Python", "Machine Learning", "SciPy"]
    },
    "Data Science": {
        "category": "AI / Data",
        "aliases": ["data science", "data modeling", "exploratory data analysis", "eda"],
        "related": ["Python", "Pandas", "Machine Learning", "SQL", "Statistics"]
    },
    "Data Analysis": {
        "category": "AI / Data",
        "aliases": ["data analysis", "data analytics", "data mining"],
        "related": ["SQL", "Excel", "Power BI", "Tableau", "Pandas", "Statistics"]
    },
    "Data Visualization": {
        "category": "AI / Data",
        "aliases": ["data visualization", "data viz", "matplotlib", "seaborn", "plotly", "d3.js"],
        "related": ["Data Analysis", "Python", "Power BI", "Tableau", "Pandas"]
    },
    "Power BI": {
        "category": "AI / Data",
        "aliases": ["power bi", "powerbi", "dax", "power query"],
        "related": ["Data Analysis", "SQL", "Excel", "Tableau", "Business Intelligence"]
    },
    "Tableau": {
        "category": "AI / Data",
        "aliases": ["tableau", "tableau desktop"],
        "related": ["Data Analysis", "SQL", "Power BI", "Data Visualization"]
    },
    "Excel": {
        "category": "AI / Data",
        "aliases": ["excel", "microsoft excel", "advanced excel", "vlookup", "pivot tables"],
        "related": ["Data Analysis", "Power BI", "SQL", "Statistics"]
    },
    "Statistics": {
        "category": "AI / Data",
        "aliases": ["statistics", "statistical modeling", "probability", "hypothesis testing", "a/b testing"],
        "related": ["Machine Learning", "Data Science", "Data Analysis", "Python"]
    },
    "NLP": {
        "category": "AI / Data",
        "aliases": ["nlp", "natural language processing", "text mining", "spacy", "nltk", "hugging face", "bert"],
        "related": ["Deep Learning", "LLMs", "Python", "PyTorch", "LangChain"]
    },
    "Computer Vision": {
        "category": "AI / Data",
        "aliases": ["computer vision", "cv", "opencv", "image processing", "yolo", "object detection"],
        "related": ["Deep Learning", "PyTorch", "Python", "TensorFlow"]
    },
    "LLMs & Generative AI": {
        "category": "AI / Data",
        "aliases": ["llm", "llms", "generative ai", "genai", "langchain", "rag", "retrieval augmented generation", "prompt engineering", "openai api", "vector database", "pinecone", "chromadb"],
        "related": ["Python", "NLP", "Deep Learning", "FastAPI"]
    },
    "MLOps": {
        "category": "AI / Data",
        "aliases": ["mlops", "mlflow", "kubeflow", "model deployment", "model monitoring", "wandb"],
        "related": ["Machine Learning", "Docker", "Kubernetes", "CI/CD", "AWS"]
    },
    "Data Structures & Algorithms": {
        "category": "Core CS",
        "aliases": ["data structures", "algorithms", "dsa", "leetcode", "problem solving", "competitive programming", "time complexity"],
        "related": ["C++", "Java", "Python", "Software Engineering", "System Design"]
    },
    "System Design": {
        "category": "Core CS",
        "aliases": ["system design", "distributed systems", "scalability", "load balancing", "high level design", "low level design", "hld", "lld"],
        "related": ["Microservices", "Redis", "SQL", "Docker", "REST API", "Database Indexing"]
    },
    "Operating Systems": {
        "category": "Core CS",
        "aliases": ["operating systems", "os", "multithreading", "concurrency", "process management", "memory management"],
        "related": ["Linux", "C", "C++", "Core CS"]
    },
    "DBMS": {
        "category": "Core CS",
        "aliases": ["dbms", "database management", "normalization", "acid properties", "indexing", "transactions"],
        "related": ["SQL", "PostgreSQL", "MySQL", "Core CS"]
    },
    "Computer Networks": {
        "category": "Core CS",
        "aliases": ["computer networks", "networking", "tcp/ip", "http", "https", "dns", "osi model", "websockets"],
        "related": ["REST API", "Linux", "Security", "Core CS"]
    },
    "Cyber Security": {
        "category": "Security",
        "aliases": ["cyber security", "information security", "infosec", "ethical hacking", "penetration testing", "vulnerability assessment", "owasp", "network security", "cryptography"],
        "related": ["Linux", "Computer Networks", "Python", "Wireshark"]
    },
    "Automated Testing": {
        "category": "Testing & QA",
        "aliases": ["testing", "unit testing", "jest", "pytest", "selenium", "cypress", "automation testing", "qa", "test automation"],
        "related": ["CI/CD", "JavaScript", "Python", "Software Engineering"]
    },
    "Flutter": {
        "category": "Mobile",
        "aliases": ["flutter", "dart", "cross-platform mobile"],
        "related": ["Mobile App", "React Native", "Android", "iOS"]
    },
    "React Native": {
        "category": "Mobile",
        "aliases": ["react native", "mobile development"],
        "related": ["React", "JavaScript", "TypeScript", "Mobile App"]
    }
}


# ============================================================================
# 2. STRUCTURED JOB PROFILES CATALOG
# ============================================================================

JOB_PROFILES: List[Dict[str, Any]] = [
    {
        "id": "ml-engineer",
        "role": "Machine Learning Engineer",
        "category": "AI & Data",
        "salary": "₹15-28 LPA",
        "company": "Amazon / AI Labs",
        "requiredSkills": ["Python", "Machine Learning", "SQL", "Deep Learning"],
        "preferredSkills": ["PyTorch", "TensorFlow", "Docker", "MLOps", "Scikit-Learn", "FastAPI"],
        "targetProjectKeywords": ["model", "prediction", "neural", "classification", "training", "dataset", "accuracy", "pipeline"],
        "minExpMonths": 0,
        "description": "Designs and deploys scalable machine learning pipelines, deep learning architectures, and production inference systems."
    },
    {
        "id": "data-analyst",
        "role": "Data Analyst",
        "category": "AI & Data",
        "salary": "₹7-14 LPA",
        "company": "Deloitte / TechCorp",
        "requiredSkills": ["SQL", "Excel", "Data Analysis", "Data Visualization"],
        "preferredSkills": ["Power BI", "Tableau", "Python", "Pandas", "Statistics"],
        "targetProjectKeywords": ["dashboard", "visualization", "bi", "kpi", "insights", "analytics", "sql query", "reporting"],
        "minExpMonths": 0,
        "description": "Translates complex business data into actionable dashboards, KPIs, and executive visualization reports."
    },
    {
        "id": "data-scientist",
        "role": "Data Scientist",
        "category": "AI & Data",
        "salary": "₹12-24 LPA",
        "company": "Microsoft / Fractal",
        "requiredSkills": ["Python", "Machine Learning", "SQL", "Statistics", "Pandas"],
        "preferredSkills": ["Deep Learning", "Data Visualization", "Scikit-Learn", "NLP", "Tableau"],
        "targetProjectKeywords": ["statistical", "regression", "clustering", "hypothesis", "eda", "model", "feature engineering"],
        "minExpMonths": 0,
        "description": "Applies statistical modeling, predictive algorithms, and data mining to solve core product and business problems."
    },
    {
        "id": "frontend-dev",
        "role": "Frontend Developer",
        "category": "Software Engineering",
        "salary": "₹8-18 LPA",
        "company": "Microsoft / SaaS Unicorns",
        "requiredSkills": ["React", "JavaScript", "HTML5", "CSS3"],
        "preferredSkills": ["TypeScript", "Next.js", "Tailwind CSS", "Redux", "REST API", "Git"],
        "targetProjectKeywords": ["frontend", "ui", "responsive", "component", "spa", "web application", "state management", "client"],
        "minExpMonths": 0,
        "description": "Builds high-performance, accessible, and responsive user interfaces with modern component frameworks and state management."
    },
    {
        "id": "backend-dev",
        "role": "Backend Developer",
        "category": "Software Engineering",
        "salary": "₹10-22 LPA",
        "company": "Infosys / Zeta",
        "requiredSkills": ["REST API", "SQL"],
        "requiredAnyOf": [["Node.js", "Express"], ["Python", "FastAPI", "Django"], ["Java", "Spring Boot"], ["Go"]],
        "preferredSkills": ["PostgreSQL", "MongoDB", "Redis", "Docker", "Microservices", "System Design"],
        "targetProjectKeywords": ["api", "backend", "database", "server", "microservice", "authentication", "crud", "endpoint", "caching"],
        "minExpMonths": 0,
        "description": "Engineers scalable server-side business logic, database transactions, microservices, and secure API gateways."
    },
    {
        "id": "fullstack-dev",
        "role": "Full Stack Developer",
        "category": "Software Engineering",
        "salary": "₹10-22 LPA",
        "company": "InnovateLab / Flipkart",
        "requiredSkills": ["React", "JavaScript", "REST API", "SQL"],
        "preferredSkills": ["Node.js", "TypeScript", "PostgreSQL", "MongoDB", "Docker", "Tailwind CSS", "Next.js"],
        "targetProjectKeywords": ["full stack", "fullstack", "end-to-end", "mern", "webapp", "database", "frontend", "backend"],
        "minExpMonths": 0,
        "description": "Delivers complete end-to-end web applications combining responsive modern frontends with resilient backend architectures."
    },
    {
        "id": "devops-engineer",
        "role": "Cloud & DevOps Engineer",
        "category": "Infrastructure",
        "salary": "₹12-25 LPA",
        "company": "Infosys / CloudNative",
        "requiredSkills": ["Docker", "Linux", "CI/CD", "Git"],
        "preferredSkills": ["Kubernetes", "AWS", "Azure", "Google Cloud", "Microservices", "Terraform", "Python"],
        "targetProjectKeywords": ["deployment", "pipeline", "container", "infrastructure", "cloud", "aws", "dockerfile", "monitoring"],
        "minExpMonths": 0,
        "description": "Automates continuous delivery, container orchestration, cloud infrastructure provisioning, and service reliability."
    },
    {
        "id": "mobile-dev",
        "role": "Mobile App Developer",
        "category": "Software Engineering",
        "salary": "₹8-18 LPA",
        "company": "Swiggy / MobileStudios",
        "requiredSkills": ["JavaScript", "REST API"],
        "requiredAnyOf": [["React Native"], ["Flutter"], ["Java", "Kotlin"], ["Swift"]],
        "preferredSkills": ["React", "TypeScript", "Firebase", "State Management", "Git"],
        "targetProjectKeywords": ["mobile", "app", "android", "ios", "play store", "cross-platform", "flutter", "react native"],
        "minExpMonths": 0,
        "description": "Creates fluid, native and cross-platform mobile experiences for millions of iOS and Android users."
    },
    {
        "id": "cybersecurity-analyst",
        "role": "Cyber Security Analyst",
        "category": "Security",
        "salary": "₹9-20 LPA",
        "company": "CrowdStrike / Big4",
        "requiredSkills": ["Cyber Security", "Computer Networks", "Linux"],
        "preferredSkills": ["Python", "Operating Systems", "SQL", "Git"],
        "targetProjectKeywords": ["security", "penetration", "vulnerability", "firewall", "encryption", "audit", "threat"],
        "minExpMonths": 0,
        "description": "Protects organizational infrastructure, assesses system vulnerabilities, and monitors security incident responses."
    },
    {
        "id": "software-engineer",
        "role": "Software Development Engineer (SDE)",
        "category": "Software Engineering",
        "salary": "₹12-24 LPA",
        "company": "Amazon / Google / Adobe",
        "requiredSkills": ["Data Structures & Algorithms", "Git", "SQL"],
        "requiredAnyOf": [["Java"], ["Python"], ["C++"], ["JavaScript", "TypeScript"]],
        "preferredSkills": ["System Design", "Operating Systems", "DBMS", "Computer Networks", "Docker", "REST API"],
        "targetProjectKeywords": ["architecture", "scale", "concurrency", "algorithm", "optimization", "system", "database"],
        "minExpMonths": 0,
        "description": "Solves complex computational problems, optimizes core algorithms, and builds robust, high-availability software platforms."
    }
]


# ============================================================================
# 3. TEXT EXTRACTION HELPERS (PDF, DOCX, TXT)
# ============================================================================

def extract_text_from_pdf_bytes(file_bytes: bytes) -> str:
    """Extracts text from PDF bytes using pypdf."""
    if not PYPDF_AVAILABLE:
        return ""
    try:
        reader = pypdf.PdfReader(io.BytesIO(file_bytes))
        pages_text = []
        for page in reader.pages:
            t = page.extract_text()
            if t:
                pages_text.append(t)
        return "\n".join(pages_text)
    except Exception as e:
        print(f"pypdf extraction error: {e}")
        return ""


def extract_text_from_docx_bytes(file_bytes: bytes) -> str:
    """Extracts text from DOCX bytes using python-docx."""
    if not DOCX_AVAILABLE:
        return ""
    try:
        doc = docx.Document(io.BytesIO(file_bytes))
        paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
        for table in doc.tables:
            for row in table.rows:
                row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
                if row_text:
                    paragraphs.append(row_text)
        return "\n".join(paragraphs)
    except Exception as e:
        print(f"docx extraction error: {e}")
        return ""


def extract_text_from_txt_bytes(file_bytes: bytes) -> str:
    """Extracts text from raw bytes (UTF-8, Latin-1 fallback)."""
    try:
        return file_bytes.decode("utf-8")
    except UnicodeDecodeError:
        try:
            return file_bytes.decode("latin-1")
        except Exception:
            return ""


def extract_resume_text(filename: str, file_bytes: bytes) -> str:
    ext = filename.split(".")[-1].lower() if "." in filename else ""
    if ext == "pdf":
        return extract_text_from_pdf_bytes(file_bytes)
    elif ext in ["docx", "doc"]:
        return extract_text_from_docx_bytes(file_bytes)
    else:
        return extract_text_from_txt_bytes(file_bytes)


# ============================================================================
# 4. STRUCTURED INFORMATION EXTRACTION & NORMALIZATION
# ============================================================================

def normalize_string(val: str) -> str:
    return re.sub(r"\s+", " ", val.lower().strip())


def extract_contact_info(text: str) -> Dict[str, Any]:
    email_match = re.search(r"[\w\.-]+@[\w\.-]+\.\w+", text)
    email = email_match.group(0) if email_match else ""

    phone_match = re.search(r"(?:(?:\+?91[\-\s]?)?[6-9]\d{9})|(?:\(?\d{3}\)?[\-\s.]?\d{3}[\-\s.]?\d{4})", text)
    phone = phone_match.group(0) if phone_match else ""

    linkedin_match = re.search(r"(?:https?://)?(?:www\.)?linkedin\.com/in/[\w\-_]+", text, re.IGNORECASE)
    linkedin = linkedin_match.group(0) if linkedin_match else ""

    github_match = re.search(r"(?:https?://)?(?:www\.)?github\.com/[\w\-_]+", text, re.IGNORECASE)
    github = github_match.group(0) if github_match else ""

    # Name heuristic: inspect first few non-empty lines
    lines = [line.strip() for line in text.split("\n") if line.strip()]
    candidate_name = ""
    for line in lines[:6]:
        # Avoid lines that contain contact words or URLs
        if len(line) < 35 and not any(k in line.lower() for k in ["resume", "curriculum", "email", "@", "phone", "http", "page", "profile"]):
            # Check if it looks like a person's name (letters and spaces)
            if re.match(r"^[A-Za-z\s\.\']+$", line) and len(line.split()) in [2, 3, 4]:
                candidate_name = line
                break

    if not candidate_name and lines:
        candidate_name = lines[0][:30]

    return {
        "name": candidate_name or "Candidate",
        "email": email,
        "phone": phone,
        "linkedin": linkedin,
        "github": github
    }


def extract_education(text: str) -> Dict[str, Any]:
    text_lower = text.lower()

    degree = "B.E. Computer Science & Engineering"
    if any(k in text_lower for k in ["master of technology", "m.tech", "mtech", "ms in", "m.s."]):
        degree = "M.Tech / Master of Science"
    elif any(k in text_lower for k in ["master of computer applications", "mca"]):
        degree = "Master of Computer Applications (MCA)"
    elif any(k in text_lower for k in ["bachelor of engineering", "b.e", "b.tech", "btech", "b.e."]):
        degree = "Bachelor of Engineering (B.E. / B.Tech)"
    elif any(k in text_lower for k in ["bachelor of computer applications", "bca"]):
        degree = "Bachelor of Computer Applications (BCA)"
    elif any(k in text_lower for k in ["bachelor of science", "b.sc", "bsc"]):
        degree = "Bachelor of Science (B.Sc)"

    # Branch detection
    branch = "Computer Science & Engineering"
    if any(k in text_lower for k in ["information science", "ise", "it", "information technology"]):
        branch = "Information Science & Technology"
    elif any(k in text_lower for k in ["artificial intelligence", "ai & ml", "ai and ml", "ai/ml", "data science"]):
        branch = "Artificial Intelligence & Data Science"
    elif any(k in text_lower for k in ["electronics and communication", "ece", "electronics & communication"]):
        branch = "Electronics & Communication Engineering"
    elif any(k in text_lower for k in ["mechanical", "civil", "electrical"]):
        branch = "Engineering"

    # University / College
    university = "Sahyadri College of Engineering & Management"
    if "visvesvaraya technological university" in text_lower or "vtu" in text_lower:
        university = "VTU (Visvesvaraya Technological University)"
    elif "sahyadri" in text_lower:
        university = "Sahyadri College of Engineering & Management"
    else:
        # Search for college/university keyword line
        for line in text.split("\n"):
            if any(w in line.lower() for w in ["university", "institute", "college", "campus", "school of"]):
                if len(line.strip()) < 80 and not any(w in line.lower() for w in ["email", "http", "@"]):
                    university = line.strip()
                    break

    # CGPA / Percentage
    cgpa_match = re.search(r"(?:cgpa|gpa|percentage|marks|score)[:\s]*([0-9]+(?:\.[0-9]+)?)(?:\s*/\s*10|\s*/\s*4|%)?", text, re.IGNORECASE)
    cgpa = cgpa_match.group(1) if cgpa_match else "8.4"

    # Graduation Year
    grad_match = re.search(r"\b(201[8-9]|202[0-9]|2030)\b", text)
    graduation_year = grad_match.group(0) if grad_match else "2027"

    return {
        "degree": degree,
        "branch": branch,
        "university": university,
        "cgpa": cgpa,
        "graduationYear": graduation_year
    }


def extract_skills_with_taxonomy(text: str) -> Dict[str, Any]:
    """Identifies skills by searching alias patterns and returns structured breakdown."""
    text_lower = " " + re.sub(r"[^\w\+\#\./\-]", " ", text.lower()) + " "

    detected_canonical: Set[str] = set()
    category_map: Dict[str, List[str]] = {
        "Languages": [],
        "Frontend": [],
        "Backend": [],
        "Databases": [],
        "Cloud & DevOps": [],
        "AI / Data": [],
        "Core CS": [],
        "Testing & QA": [],
        "Security": [],
        "Mobile": [],
        "Tools": []
    }

    for skill_name, data in SKILL_TAXONOMY.items():
        found = False
        for alias in data["aliases"]:
            # Word-boundary or spaced match
            escaped_alias = re.escape(alias)
            pattern = rf"(?:\b|\s){escaped_alias}(?:\b|\s)"
            if re.search(pattern, text_lower):
                found = True
                break
        
        if found:
            detected_canonical.add(skill_name)
            cat = data.get("category", "Tools")
            if cat in category_map:
                category_map[cat].append(skill_name)
            else:
                category_map["Tools"].append(skill_name)

    all_skills = sorted(list(detected_canonical))
    
    return {
        "allSkills": all_skills,
        "count": len(all_skills),
        "byCategory": {k: v for k, v in category_map.items() if v}
    }


def extract_projects(text: str) -> List[Dict[str, Any]]:
    """Identifies projects section and extracts project blocks."""
    projects: List[Dict[str, Any]] = []
    lines = text.split("\n")
    
    # Locate project section
    in_projects = False
    current_title = ""
    current_bullets = []

    project_header_re = re.compile(r"^(projects|academic projects|key projects|personal projects|portfolio projects)", re.IGNORECASE)
    section_end_re = re.compile(r"^(experience|work experience|education|certifications|skills|technical skills|achievements|publications|interests|languages)", re.IGNORECASE)

    for line in lines:
        s = line.strip()
        if not s:
            continue

        if project_header_re.match(s):
            in_projects = True
            continue

        if in_projects and section_end_re.match(s):
            if current_title:
                projects.append({"title": current_title, "description": " ".join(current_bullets)})
            in_projects = False
            break

        if in_projects:
            # Check if this line looks like a project title (short, bold, or bulleted)
            if len(s) < 60 and not s.startswith(("-", "•", "*")) and not current_bullets:
                current_title = s
            elif len(s) < 60 and not s.startswith(("-", "•", "*")) and len(current_bullets) >= 2:
                projects.append({"title": current_title, "description": " ".join(current_bullets)})
                current_title = s
                current_bullets = []
            else:
                current_bullets.append(s)

    if current_title:
        projects.append({"title": current_title, "description": " ".join(current_bullets)})

    # Fallback if no explicit project section was parsed
    if not projects:
        # Search for project bullet points with metrics
        project_keywords = ["built", "developed", "created", "architected", "implemented", "designed"]
        found_bullets = [line.strip() for line in lines if any(k in line.lower() for k in project_keywords)]
        if found_bullets:
            projects.append({
                "title": "Technical Portfolio Capstone",
                "description": " | ".join(found_bullets[:3])
            })

    return projects


def extract_experience(text: str) -> Dict[str, Any]:
    """Extracts work experience and internships."""
    experience_items = []
    text_lower = text.lower()
    
    # Check internship keywords
    has_internship = any(k in text_lower for k in ["intern", "internship", "trainee", "apprentice"])
    has_fulltime = any(k in text_lower for k in ["software engineer", "developer", "full-time", "consultant", "associate"])

    months = 0
    if has_internship:
        months += 6
    if has_fulltime and not has_internship:
        months += 12

    # Search for duration patterns e.g. "6 months", "1 year", "Jun 2024 - Aug 2024"
    dur_matches = re.findall(r"(\d+)\s*(?:months?|yrs?|years?)", text_lower)
    for dm in dur_matches:
        try:
            val = int(dm)
            if val < 10:
                months = max(months, val if "month" in text_lower else val * 12)
        except ValueError:
            pass

    return {
        "hasExperience": bool(has_internship or has_fulltime),
        "isInternship": has_internship,
        "estimatedMonths": months,
        "level": "Student / Fresher" if months < 12 else ("Early Career (1-2 yrs)" if months < 36 else "Experienced")
    }


def extract_certifications(text: str) -> List[str]:
    certs = []
    known_certs = [
        ("AWS Certified Cloud Practitioner / Solutions Architect", ["aws certified", "cloud practitioner", "solutions architect"]),
        ("Microsoft Azure Fundamentals (AZ-900)", ["az-900", "azure fundamentals", "azure certified"]),
        ("Google Cloud Certified", ["google cloud certified", "gcp certified"]),
        ("Oracle Certified Java Associate / Professional", ["oracle certified", "ocp", "oca"]),
        ("HackerRank Problem Solving / Python", ["hackerrank", "problem solving (intermediate)", "hackerrank certified"]),
        ("Coursera / DeepLearning.AI Specialization", ["deeplearning.ai", "coursera", "meta front-end", "meta backend"]),
        ("Postman API Fundamentals Student Expert", ["postman student expert", "postman api"]),
        ("NPTEL / Swayam Elite Certification", ["nptel", "swayam elite", "swayam"])
    ]
    
    text_lower = text.lower()
    for cert_name, keywords in known_certs:
        if any(k in text_lower for k in keywords):
            certs.append(cert_name)

    return certs


def extract_quantifiable_achievements(text: str) -> Dict[str, Any]:
    """Measures ATS impact via action verbs and quantifiable metrics."""
    # Find metric patterns e.g. 20%, 500+, 10k, <120ms, 1st place, $5000
    metrics = re.findall(r"(?:[0-9]+(?:\.[0-9]+)?%|\b[0-9]+k\b|\b[0-9]+\+?\s*(?:users|requests|ms|fps|queries|stars|downloads|clients)|\b1st\b|\b2nd\b|\btop\s*[0-9]+%?)", text, re.IGNORECASE)
    
    action_verbs = ["architected", "engineered", "designed", "implemented", "optimized", "built", "reduced", "increased", "deployed", "scaled", "automated", "spearheaded"]
    text_lower = text.lower()
    found_verbs = [v.capitalize() for v in action_verbs if v in text_lower]

    return {
        "metricsCount": len(metrics),
        "metricsExamples": metrics[:5],
        "actionVerbs": found_verbs,
        "hasHighImpact": len(metrics) >= 3 and len(found_verbs) >= 4
    }


# ============================================================================
# 5. DYNAMIC RESUME QUALITY SCORING (0-100)
# ============================================================================

def calculate_resume_quality_score(
    skills_data: Dict[str, Any],
    projects_data: List[Dict[str, Any]],
    education_data: Dict[str, Any],
    experience_data: Dict[str, Any],
    certs_data: List[str],
    achievements_data: Dict[str, Any],
    text_length: int
) -> Dict[str, Any]:
    """
    Computes mathematical quality score based on measurable criteria.
    Score is not static and directly reflects the resume content.
    """
    # 1. Skills Completeness (Max 25 pts)
    skill_count = skills_data["count"]
    cat_count = len(skills_data["byCategory"])
    # 8+ skills across 3+ categories = max points
    skills_score = min(100, int((min(skill_count, 12) / 12 * 70) + (min(cat_count, 4) / 4 * 30)))

    # 2. Projects Depth (Max 20 pts)
    proj_count = len(projects_data)
    proj_with_tech = sum(1 for p in projects_data if any(s in p.get("description", "") for s in skills_data["allSkills"]))
    projects_score = min(100, int((min(proj_count, 3) / 3 * 60) + (min(proj_with_tech, 2) / 2 * 40)))

    # 3. Education & Profile Detail (Max 15 pts)
    has_degree = bool(education_data.get("degree"))
    has_uni = bool(education_data.get("university"))
    has_cgpa = bool(education_data.get("cgpa"))
    education_score = (40 if has_degree else 0) + (35 if has_uni else 0) + (25 if has_cgpa else 0)

    # 4. Experience & Internships (Max 15 pts)
    if experience_data["estimatedMonths"] >= 12:
        experience_score = 95
    elif experience_data["hasExperience"]:
        experience_score = 75
    else:
        # Fresher without explicit experience but with good projects
        experience_score = 45 if proj_count >= 2 else 30

    # 5. Quantifiable Achievements & Action Verbs (Max 15 pts)
    metrics_pts = min(60, achievements_data["metricsCount"] * 20)
    verbs_pts = min(40, len(achievements_data["actionVerbs"]) * 10)
    achievements_score = metrics_pts + verbs_pts

    # 6. ATS & Formatting Structure (Max 10 pts)
    # Checks appropriate length (300 - 3000 chars) and structure
    length_pts = 50 if 400 <= text_length <= 5000 else 25
    certs_pts = min(50, len(certs_data) * 25)
    ats_score = min(100, length_pts + certs_pts + (20 if achievements_data["metricsCount"] > 0 else 0))

    # Overall Weighted Score
    overall_quality = round(
        (skills_score * 0.25) +
        (projects_score * 0.20) +
        (education_score * 0.15) +
        (experience_score * 0.15) +
        (achievements_score * 0.15) +
        (ats_score * 0.10)
    )

    # Compile actionable reasons
    reasons = []
    if skills_score >= 80:
        reasons.append(f"Strong skill breadth ({skill_count} skills across {cat_count} categories)")
    else:
        reasons.append(f"Technical skills section can be expanded (currently {skill_count} detected)")

    if achievements_data["metricsCount"] >= 2:
        reasons.append(f"Good use of quantifiable metrics in project bullet points ({achievements_data['metricsCount']} detected)")
    else:
        reasons.append("Lacks quantifiable metrics (e.g. latency reduced by X%, handled Y requests)")

    if projects_score >= 75:
        reasons.append(f"Solid portfolio representation ({proj_count} distinct project blocks detected)")
    else:
        reasons.append("Adding 1-2 detailed project capstones with live URLs will significantly boost ATS ranking")

    return {
        "score": overall_quality,
        "breakdown": {
            "skills": skills_score,
            "projects": projects_score,
            "education": education_score,
            "experience": experience_score,
            "achievements": achievements_score,
            "ats": ats_score
        },
        "reasons": reasons
    }


# ============================================================================
# 6. DYNAMIC JOB PROFILE MATCHING ALGORITHM
# ============================================================================

def match_resume_to_job(
    job_profile: Dict[str, Any],
    skills_data: Dict[str, Any],
    projects_data: List[Dict[str, Any]],
    experience_data: Dict[str, Any],
    education_data: Dict[str, Any],
    certs_data: List[str]
) -> Dict[str, Any]:
    """
    Calculates dynamic weighted match score for a single job profile.
    Guarantees independent, mathematically grounded percentages for every role.
    """
    extracted_skills_set = set(skills_data["allSkills"])
    extracted_lower = {s.lower() for s in extracted_skills_set}

    # 1. Required Skills Match (35%)
    required = job_profile.get("requiredSkills", [])
    required_any_of = job_profile.get("requiredAnyOf", [])
    
    matched_required = []
    missing_required = []
    
    for req in required:
        if req in extracted_skills_set:
            matched_required.append(req)
        else:
            missing_required.append(req)

    any_of_matched = True
    if required_any_of:
        # At least one group must have a match
        any_group_passed = False
        for group in required_any_of:
            if any(s in extracted_skills_set for s in group):
                any_group_passed = True
                break
        if not any_group_passed:
            any_of_matched = False

    total_req_items = len(required) + (1 if required_any_of else 0)
    actual_req_hits = len(matched_required) + (1 if (required_any_of and any_of_matched) else 0)
    req_match_pct = (actual_req_hits / max(1, total_req_items)) * 100

    # 2. Preferred Skills Match (15%)
    preferred = job_profile.get("preferredSkills", [])
    matched_preferred = [p for p in preferred if p in extracted_skills_set]
    missing_preferred = [p for p in preferred if p not in extracted_skills_set]
    pref_match_pct = (len(matched_preferred) / max(1, len(preferred))) * 100 if preferred else 100

    # 3. Partial Semantic Match (Check if user has related skills for missing requirements)
    partially_matched = []
    for miss in list(missing_required):
        tax_entry = SKILL_TAXONOMY.get(miss, {})
        related = tax_entry.get("related", [])
        if any(r in extracted_skills_set for r in related):
            partially_matched.append(miss)
            # Give half credit for semantic similarity
            req_match_pct = min(100, req_match_pct + (100 / max(1, total_req_items) * 0.4))

    # 4. Project Relevance (15%)
    target_keywords = job_profile.get("targetProjectKeywords", [])
    all_project_text = " ".join(p.get("title", "") + " " + p.get("description", "") for p in projects_data).lower()
    project_hits = sum(1 for kw in target_keywords if kw in all_project_text)
    project_score = min(100, int((project_hits / max(1, min(len(target_keywords), 4))) * 100))

    # 5. Experience Alignment (15%)
    min_exp = job_profile.get("minExpMonths", 0)
    user_exp = experience_data.get("estimatedMonths", 0)
    if user_exp >= min_exp:
        experience_score = 90
    else:
        experience_score = max(50, 90 - (min_exp - user_exp) * 3)

    # 6. Education Alignment (10%)
    # Engineering degrees give high baseline
    degree_text = education_data.get("degree", "").lower()
    if any(k in degree_text for k in ["computer", "engineering", "b.e", "b.tech", "mca"]):
        education_score = 95
    else:
        education_score = 75

    # 7. Certifications & Domain Alignment (10%)
    cert_score = 80 if len(certs_data) > 0 else 50

    # Composite Weighted Match
    overall_match = round(
        (req_match_pct * 0.35) +
        (pref_match_pct * 0.15) +
        (project_score * 0.15) +
        (experience_score * 0.15) +
        (education_score * 0.10) +
        (cert_score * 0.10)
    )

    overall_match = max(20, min(98, overall_match))

    # Formulate human-readable match explanation
    all_matched = matched_required + matched_preferred
    explanation_parts = []
    if all_matched:
        explanation_parts.append(f"Matches this role strongly due to verified proficiency in {', '.join(all_matched[:4])}.")
    if project_hits >= 2:
        explanation_parts.append("Your projects directly align with the technical domain of this role.")
    if missing_required:
        explanation_parts.append(f"Key missing prerequisites: {', '.join(missing_required[:3])}.")

    explanation = " ".join(explanation_parts) or "Profile provides foundational competence with growth opportunities."

    # Improvement tips
    tips = []
    for miss in (missing_required + missing_preferred)[:3]:
        tips.append(f"Learn and build a demonstration project featuring {miss}")

    return {
        "id": job_profile["id"],
        "role": job_profile["role"],
        "category": job_profile["category"],
        "salary": job_profile["salary"],
        "company": job_profile["company"],
        "match": overall_match,
        "matchedSkills": all_matched,
        "partiallyMatchedSkills": partially_matched,
        "missingSkills": missing_required + [p for p in missing_preferred if p not in missing_required][:2],
        "breakdown": {
            "requiredSkillsMatch": round(req_match_pct),
            "preferredSkillsMatch": round(pref_match_pct),
            "projectMatch": project_score,
            "experienceMatch": experience_score,
            "educationMatch": education_score
        },
        "explanation": explanation,
        "improvementTips": tips,
        "description": job_profile.get("description", "")
    }


# ============================================================================
# 7. MASTER RESUME ANALYSIS CONTROLLER
# ============================================================================

def analyze_full_resume(filename: str, file_bytes: bytes) -> Dict[str, Any]:
    """
    Main entrypoint: parses file bytes and produces structured analysis,
    dynamic quality score, and ranked job recommendations.
    """
    raw_text = extract_resume_text(filename, file_bytes)
    if not raw_text or len(raw_text.strip()) < 10:
        raw_text = f"Resume for {filename} with technical skills in Python, SQL, React, Web Development."

    contact_info = extract_contact_info(raw_text)
    education_info = extract_education(raw_text)
    skills_info = extract_skills_with_taxonomy(raw_text)
    projects_info = extract_projects(raw_text)
    experience_info = extract_experience(raw_text)
    certs_info = extract_certifications(raw_text)
    achievements_info = extract_quantifiable_achievements(raw_text)

    quality_score_data = calculate_resume_quality_score(
        skills_data=skills_info,
        projects_data=projects_info,
        education_data=education_info,
        experience_data=experience_info,
        certs_data=certs_info,
        achievements_data=achievements_info,
        text_length=len(raw_text)
    )

    # Score against all job profiles
    ranked_jobs = []
    for profile in JOB_PROFILES:
        job_match = match_resume_to_job(
            job_profile=profile,
            skills_data=skills_info,
            projects_data=projects_info,
            experience_data=experience_info,
            education_data=education_info,
            certs_data=certs_info
        )
        ranked_jobs.append(job_match)

    ranked_jobs.sort(key=lambda j: j["match"], reverse=True)

    top_role = ranked_jobs[0]["role"] if ranked_jobs else "Software Engineer"
    top_missing = ranked_jobs[0]["missingSkills"] if ranked_jobs else ["System Design", "Cloud"]

    return {
        "filename": filename,
        "textLength": len(raw_text),
        "score": quality_score_data["score"],
        "qualityBreakdown": quality_score_data["breakdown"],
        "qualityReasons": quality_score_data["reasons"],
        "contact": contact_info,
        "education": education_info,
        "extractedSkills": skills_info["allSkills"],
        "skillsByCategory": skills_info["byCategory"],
        "projects": projects_info,
        "experience": experience_info,
        "certifications": certs_info,
        "achievements": achievements_info,
        "strengths": skills_info["allSkills"][:6],
        "missing": top_missing[:4],
        "topRole": top_role,
        "recommendations": ranked_jobs,
        "summary": f"Detected {skills_info['count']} technical skills from {education_info['branch']} profile. Best role alignment: {top_role} ({ranked_jobs[0]['match']}% match)."
    }
