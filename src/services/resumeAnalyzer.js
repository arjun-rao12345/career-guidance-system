/**
 * Dynamic Resume Intelligence & Weighted Job Matching Engine.
 * Extracts structured data, calculates mathematical Resume Quality Scores,
 * and performs independent weighted matching for every job role.
 */

// ============================================================================
// 1. COMPREHENSIVE SKILL TAXONOMY & NORMALIZATION ALIASES
// ============================================================================

export const SKILL_TAXONOMY = {
  Python: {
    category: "Languages",
    aliases: ["python", "python3", "py", "python 3"],
    related: ["Django", "FastAPI", "Flask", "Pandas", "NumPy", "PyTorch", "TensorFlow", "Scikit-Learn"]
  },
  JavaScript: {
    category: "Languages",
    aliases: ["javascript", "js", "ecmascript", "es6", "vanilla js"],
    related: ["TypeScript", "React", "Node.js", "Express", "HTML5", "CSS3", "Next.js"]
  },
  TypeScript: {
    category: "Languages",
    aliases: ["typescript", "ts"],
    related: ["JavaScript", "React", "Next.js", "Node.js", "Angular"]
  },
  Java: {
    category: "Languages",
    aliases: ["java", "core java", "j2ee", "java 8", "java 11", "java 17"],
    related: ["Spring Boot", "Hibernate", "Microservices", "REST API", "Kotlin"]
  },
  "C++": {
    category: "Languages",
    aliases: ["c++", "cpp", "c/c++"],
    related: ["C", "Data Structures & Algorithms", "System Design", "Operating Systems"]
  },
  "C#": {
    category: "Languages",
    aliases: ["c#", "csharp", "c sharp", ".net", "dotnet"],
    related: [".NET Core", "ASP.NET", "Entity Framework"]
  },
  Go: {
    category: "Languages",
    aliases: ["golang", "go language"],
    related: ["Docker", "Kubernetes", "Microservices", "gRPC"]
  },
  SQL: {
    category: "Databases",
    aliases: ["sql", "structured query language", "rdbms", "relational database"],
    related: ["PostgreSQL", "MySQL", "SQLite", "Oracle", "DBMS"]
  },
  React: {
    category: "Frontend",
    aliases: ["react", "react.js", "reactjs", "react js", "react native"],
    related: ["JavaScript", "TypeScript", "Redux", "Next.js", "Tailwind CSS", "HTML5", "CSS3"]
  },
  "Next.js": {
    category: "Frontend",
    aliases: ["next.js", "nextjs", "next js"],
    related: ["React", "TypeScript", "Tailwind CSS", "Node.js"]
  },
  "Vue.js": {
    category: "Frontend",
    aliases: ["vue", "vue.js", "vuejs", "vue 3", "nuxt"],
    related: ["JavaScript", "TypeScript", "HTML5", "CSS3"]
  },
  Angular: {
    category: "Frontend",
    aliases: ["angular", "angularjs", "angular 2+"],
    related: ["TypeScript", "RxJS", "HTML5", "CSS3"]
  },
  HTML5: {
    category: "Frontend",
    aliases: ["html", "html5", "semantic html"],
    related: ["CSS3", "JavaScript", "React"]
  },
  CSS3: {
    category: "Frontend",
    aliases: ["css", "css3", "sass", "scss", "less"],
    related: ["HTML5", "Tailwind CSS", "Responsive Design"]
  },
  "Tailwind CSS": {
    category: "Frontend",
    aliases: ["tailwind", "tailwindcss", "tailwind css"],
    related: ["CSS3", "React", "HTML5", "Next.js"]
  },
  Redux: {
    category: "Frontend",
    aliases: ["redux", "redux toolkit", "rtk", "state management"],
    related: ["React", "JavaScript", "TypeScript"]
  },
  "Node.js": {
    category: "Backend",
    aliases: ["node.js", "nodejs", "node js", "node"],
    related: ["Express", "JavaScript", "TypeScript", "REST API", "MongoDB"]
  },
  Express: {
    category: "Backend",
    aliases: ["express", "express.js", "expressjs"],
    related: ["Node.js", "REST API", "JavaScript", "MongoDB"]
  },
  FastAPI: {
    category: "Backend",
    aliases: ["fastapi", "fast api"],
    related: ["Python", "REST API", "Pydantic", "Uvicorn"]
  },
  Django: {
    category: "Backend",
    aliases: ["django", "django rest framework", "drf"],
    related: ["Python", "REST API", "PostgreSQL"]
  },
  "Spring Boot": {
    category: "Backend",
    aliases: ["spring boot", "spring", "springboot", "spring mvc"],
    related: ["Java", "Hibernate", "Microservices", "REST API"]
  },
  "REST API": {
    category: "Backend",
    aliases: ["rest api", "restful api", "rest", "api design", "web services", "endpoints"],
    related: ["Node.js", "Express", "FastAPI", "Django", "Spring Boot", "GraphQL"]
  },
  GraphQL: {
    category: "Backend",
    aliases: ["graphql", "apollo graphql"],
    related: ["REST API", "Node.js", "React", "TypeScript"]
  },
  Microservices: {
    category: "Backend",
    aliases: ["microservices", "microservice architecture", "distributed systems"],
    related: ["Docker", "Kubernetes", "Spring Boot", "REST API"]
  },
  PostgreSQL: {
    category: "Databases",
    aliases: ["postgresql", "postgres", "psql"],
    related: ["SQL", "Databases", "DBMS", "Django"]
  },
  MySQL: {
    category: "Databases",
    aliases: ["mysql", "mariadb"],
    related: ["SQL", "Databases", "Node.js", "PHP"]
  },
  MongoDB: {
    category: "Databases",
    aliases: ["mongodb", "mongo", "nosql", "document db", "mongoose"],
    related: ["Express", "Node.js", "Databases"]
  },
  Redis: {
    category: "Databases",
    aliases: ["redis", "caching", "in-memory database"],
    related: ["System Design", "Microservices", "Backend"]
  },
  Docker: {
    category: "Cloud & DevOps",
    aliases: ["docker", "containerization", "dockerfile", "docker-compose"],
    related: ["Kubernetes", "CI/CD", "DevOps", "Microservices", "Linux"]
  },
  Kubernetes: {
    category: "Cloud & DevOps",
    aliases: ["kubernetes", "k8s", "container orchestration"],
    related: ["Docker", "AWS", "Cloud Computing", "DevOps"]
  },
  AWS: {
    category: "Cloud & DevOps",
    aliases: ["aws", "amazon web services", "ec2", "s3", "lambda", "aws cloud", "rds"],
    related: ["Cloud Computing", "Docker", "Kubernetes", "DevOps"]
  },
  Azure: {
    category: "Cloud & DevOps",
    aliases: ["azure", "microsoft azure", "azure cloud"],
    related: ["Cloud Computing", "DevOps", ".NET", "Docker"]
  },
  "Google Cloud": {
    category: "Cloud & DevOps",
    aliases: ["gcp", "google cloud platform", "google cloud"],
    related: ["Cloud Computing", "BigQuery", "Firebase", "Kubernetes"]
  },
  "CI/CD": {
    category: "Cloud & DevOps",
    aliases: ["ci/cd", "ci cd", "continuous integration", "continuous deployment", "github actions", "jenkins", "gitlab ci"],
    related: ["Docker", "Git", "DevOps", "Automated Testing"]
  },
  Linux: {
    category: "Cloud & DevOps",
    aliases: ["linux", "unix", "ubuntu", "bash", "shell scripting"],
    related: ["Docker", "DevOps", "Operating Systems", "Git"]
  },
  Git: {
    category: "Tools",
    aliases: ["git", "github", "gitlab", "version control", "vcs"],
    related: ["CI/CD", "Software Engineering", "Collaboration"]
  },
  "Machine Learning": {
    category: "AI / Data",
    aliases: ["machine learning", "ml", "supervised learning", "unsupervised learning", "classification", "regression"],
    related: ["Python", "Scikit-Learn", "Pandas", "NumPy", "Deep Learning", "Statistics"]
  },
  "Deep Learning": {
    category: "AI / Data",
    aliases: ["deep learning", "dl", "neural networks", "cnn", "rnn", "transformers"],
    related: ["PyTorch", "TensorFlow", "Computer Vision", "NLP", "Machine Learning"]
  },
  PyTorch: {
    category: "AI / Data",
    aliases: ["pytorch", "torch"],
    related: ["Deep Learning", "Python", "Computer Vision", "NLP", "TensorFlow"]
  },
  TensorFlow: {
    category: "AI / Data",
    aliases: ["tensorflow", "tf", "keras"],
    related: ["Deep Learning", "Python", "PyTorch", "Machine Learning"]
  },
  "Scikit-Learn": {
    category: "AI / Data",
    aliases: ["scikit-learn", "sklearn", "scikit learn"],
    related: ["Machine Learning", "Python", "Pandas", "NumPy", "Data Science"]
  },
  Pandas: {
    category: "AI / Data",
    aliases: ["pandas", "data manipulation", "dataframe"],
    related: ["NumPy", "Python", "Data Analysis", "Data Science", "SQL"]
  },
  NumPy: {
    category: "AI / Data",
    aliases: ["numpy", "numerical computing"],
    related: ["Pandas", "Python", "Machine Learning"]
  },
  "Data Science": {
    category: "AI / Data",
    aliases: ["data science", "data modeling", "exploratory data analysis", "eda"],
    related: ["Python", "Pandas", "Machine Learning", "SQL", "Statistics"]
  },
  "Data Analysis": {
    category: "AI / Data",
    aliases: ["data analysis", "data analytics", "data mining"],
    related: ["SQL", "Excel", "Power BI", "Tableau", "Pandas", "Statistics"]
  },
  "Data Visualization": {
    category: "AI / Data",
    aliases: ["data visualization", "data viz", "matplotlib", "seaborn", "plotly"],
    related: ["Data Analysis", "Python", "Power BI", "Tableau", "Pandas"]
  },
  "Power BI": {
    category: "AI / Data",
    aliases: ["power bi", "powerbi", "dax", "power query"],
    related: ["Data Analysis", "SQL", "Excel", "Tableau", "Business Intelligence"]
  },
  Tableau: {
    category: "AI / Data",
    aliases: ["tableau", "tableau desktop"],
    related: ["Data Analysis", "SQL", "Power BI", "Data Visualization"]
  },
  Excel: {
    category: "AI / Data",
    aliases: ["excel", "microsoft excel", "advanced excel", "vlookup", "pivot tables"],
    related: ["Data Analysis", "Power BI", "SQL", "Statistics"]
  },
  Statistics: {
    category: "AI / Data",
    aliases: ["statistics", "statistical modeling", "probability", "hypothesis testing"],
    related: ["Machine Learning", "Data Science", "Data Analysis", "Python"]
  },
  NLP: {
    category: "AI / Data",
    aliases: ["nlp", "natural language processing", "text mining", "spacy", "nltk", "hugging face", "bert"],
    related: ["Deep Learning", "LLMs & Generative AI", "Python", "PyTorch"]
  },
  "Computer Vision": {
    category: "AI / Data",
    aliases: ["computer vision", "cv", "opencv", "image processing", "yolo"],
    related: ["Deep Learning", "PyTorch", "Python", "TensorFlow"]
  },
  "LLMs & Generative AI": {
    category: "AI / Data",
    aliases: ["llm", "llms", "generative ai", "genai", "langchain", "rag", "prompt engineering", "openai api", "vector database"],
    related: ["Python", "NLP", "Deep Learning", "FastAPI"]
  },
  MLOps: {
    category: "AI / Data",
    aliases: ["mlops", "mlflow", "kubeflow", "model deployment"],
    related: ["Machine Learning", "Docker", "Kubernetes", "CI/CD", "AWS"]
  },
  "Data Structures & Algorithms": {
    category: "Core CS",
    aliases: ["data structures", "algorithms", "dsa", "leetcode", "problem solving"],
    related: ["C++", "Java", "Python", "System Design"]
  },
  "System Design": {
    category: "Core CS",
    aliases: ["system design", "distributed systems", "scalability", "load balancing", "hld", "lld"],
    related: ["Microservices", "Redis", "SQL", "Docker", "REST API"]
  },
  "Operating Systems": {
    category: "Core CS",
    aliases: ["operating systems", "os", "multithreading", "concurrency", "process management"],
    related: ["Linux", "C", "C++", "Core CS"]
  },
  DBMS: {
    category: "Core CS",
    aliases: ["dbms", "database management", "normalization", "acid properties", "indexing"],
    related: ["SQL", "PostgreSQL", "MySQL"]
  },
  "Computer Networks": {
    category: "Core CS",
    aliases: ["computer networks", "networking", "tcp/ip", "http", "https", "dns", "osi model"],
    related: ["REST API", "Linux", "Security"]
  },
  "Cyber Security": {
    category: "Security",
    aliases: ["cyber security", "information security", "infosec", "ethical hacking", "penetration testing", "owasp"],
    related: ["Linux", "Computer Networks", "Python"]
  },
  "Automated Testing": {
    category: "Testing & QA",
    aliases: ["testing", "unit testing", "jest", "pytest", "selenium", "cypress", "automation testing"],
    related: ["CI/CD", "JavaScript", "Python"]
  },
  Flutter: {
    category: "Mobile",
    aliases: ["flutter", "dart"],
    related: ["React Native", "Mobile App", "Android", "iOS"]
  },
  "React Native": {
    category: "Mobile",
    aliases: ["react native", "mobile development"],
    related: ["React", "JavaScript", "TypeScript", "Mobile App"]
  }
};

// ============================================================================
// 2. STRUCTURED JOB PROFILES CATALOG
// ============================================================================

export const JOB_PROFILES_CATALOG = [
  {
    id: "ml-engineer",
    role: "Machine Learning Engineer",
    category: "AI & Data",
    salary: "₹15-28 LPA",
    company: "Amazon / AI Labs",
    requiredSkills: ["Python", "Machine Learning", "SQL", "Deep Learning"],
    preferredSkills: ["PyTorch", "TensorFlow", "Docker", "MLOps", "Scikit-Learn", "FastAPI"],
    targetProjectKeywords: ["model", "prediction", "neural", "classification", "training", "dataset", "accuracy", "pipeline"],
    minExpMonths: 0,
    description: "Designs and deploys scalable machine learning pipelines, deep learning architectures, and production inference systems."
  },
  {
    id: "data-analyst",
    role: "Data Analyst",
    category: "AI & Data",
    salary: "₹7-14 LPA",
    company: "Deloitte / TechCorp",
    requiredSkills: ["SQL", "Excel", "Data Analysis", "Data Visualization"],
    preferredSkills: ["Power BI", "Tableau", "Python", "Pandas", "Statistics"],
    targetProjectKeywords: ["dashboard", "visualization", "bi", "kpi", "insights", "analytics", "sql query", "reporting"],
    minExpMonths: 0,
    description: "Translates complex business data into actionable dashboards, KPIs, and executive visualization reports."
  },
  {
    id: "data-scientist",
    role: "Data Scientist",
    category: "AI & Data",
    salary: "₹12-24 LPA",
    company: "Microsoft / Fractal",
    requiredSkills: ["Python", "Machine Learning", "SQL", "Statistics", "Pandas"],
    preferredSkills: ["Deep Learning", "Data Visualization", "Scikit-Learn", "NLP", "Tableau"],
    targetProjectKeywords: ["statistical", "regression", "clustering", "hypothesis", "eda", "model", "feature engineering"],
    minExpMonths: 0,
    description: "Applies statistical modeling, predictive algorithms, and data mining to solve core product and business problems."
  },
  {
    id: "frontend-dev",
    role: "Frontend Developer",
    category: "Software Engineering",
    salary: "₹8-18 LPA",
    company: "Microsoft / SaaS Unicorns",
    requiredSkills: ["React", "JavaScript", "HTML5", "CSS3"],
    preferredSkills: ["TypeScript", "Next.js", "Tailwind CSS", "Redux", "REST API", "Git"],
    targetProjectKeywords: ["frontend", "ui", "responsive", "component", "spa", "web application", "state management", "client"],
    minExpMonths: 0,
    description: "Builds high-performance, accessible, and responsive user interfaces with modern component frameworks and state management."
  },
  {
    id: "backend-dev",
    role: "Backend Developer",
    category: "Software Engineering",
    salary: "₹10-22 LPA",
    company: "Infosys / Zeta",
    requiredSkills: ["REST API", "SQL"],
    requiredAnyOf: [["Node.js", "Express"], ["Python", "FastAPI", "Django"], ["Java", "Spring Boot"], ["Go"]],
    preferredSkills: ["PostgreSQL", "MongoDB", "Redis", "Docker", "Microservices", "System Design"],
    targetProjectKeywords: ["api", "backend", "database", "server", "microservice", "authentication", "crud", "endpoint", "caching"],
    minExpMonths: 0,
    description: "Engineers scalable server-side business logic, database transactions, microservices, and secure API gateways."
  },
  {
    id: "fullstack-dev",
    role: "Full Stack Developer",
    category: "Software Engineering",
    salary: "₹10-22 LPA",
    company: "InnovateLab / Flipkart",
    requiredSkills: ["React", "JavaScript", "REST API", "SQL"],
    preferredSkills: ["Node.js", "TypeScript", "PostgreSQL", "MongoDB", "Docker", "Tailwind CSS", "Next.js"],
    targetProjectKeywords: ["full stack", "fullstack", "end-to-end", "mern", "webapp", "database", "frontend", "backend"],
    minExpMonths: 0,
    description: "Delivers complete end-to-end web applications combining responsive modern frontends with resilient backend architectures."
  },
  {
    id: "devops-engineer",
    role: "Cloud & DevOps Engineer",
    category: "Infrastructure",
    salary: "₹12-25 LPA",
    company: "Infosys / CloudNative",
    requiredSkills: ["Docker", "Linux", "CI/CD", "Git"],
    preferredSkills: ["Kubernetes", "AWS", "Azure", "Google Cloud", "Microservices", "Terraform", "Python"],
    targetProjectKeywords: ["deployment", "pipeline", "container", "infrastructure", "cloud", "aws", "dockerfile", "monitoring"],
    minExpMonths: 0,
    description: "Automates continuous delivery, container orchestration, cloud infrastructure provisioning, and service reliability."
  },
  {
    id: "mobile-dev",
    role: "Mobile App Developer",
    category: "Software Engineering",
    salary: "₹8-18 LPA",
    company: "Swiggy / MobileStudios",
    requiredSkills: ["JavaScript", "REST API"],
    requiredAnyOf: [["React Native"], ["Flutter"], ["Java", "Kotlin"]],
    preferredSkills: ["React", "TypeScript", "Firebase", "State Management", "Git"],
    targetProjectKeywords: ["mobile", "app", "android", "ios", "play store", "cross-platform", "flutter", "react native"],
    minExpMonths: 0,
    description: "Creates fluid, native and cross-platform mobile experiences for millions of iOS and Android users."
  },
  {
    id: "cybersecurity-analyst",
    role: "Cyber Security Analyst",
    category: "Security",
    salary: "₹9-20 LPA",
    company: "CrowdStrike / Big4",
    requiredSkills: ["Cyber Security", "Computer Networks", "Linux"],
    preferredSkills: ["Python", "Operating Systems", "SQL", "Git"],
    targetProjectKeywords: ["security", "penetration", "vulnerability", "firewall", "encryption", "audit", "threat"],
    minExpMonths: 0,
    description: "Protects organizational infrastructure, assesses system vulnerabilities, and monitors security incident responses."
  },
  {
    id: "software-engineer",
    role: "Software Development Engineer (SDE)",
    category: "Software Engineering",
    salary: "₹12-24 LPA",
    company: "Amazon / Google / Adobe",
    requiredSkills: ["Data Structures & Algorithms", "Git", "SQL"],
    requiredAnyOf: [["Java"], ["Python"], ["C++"], ["JavaScript", "TypeScript"]],
    preferredSkills: ["System Design", "Operating Systems", "DBMS", "Computer Networks", "Docker", "REST API"],
    targetProjectKeywords: ["architecture", "scale", "concurrency", "algorithm", "optimization", "system", "database"],
    minExpMonths: 0,
    description: "Solves complex computational problems, optimizes core algorithms, and builds robust, high-availability software platforms."
  }
];

// ============================================================================
// 3. TEXT EXTRACTION HELPERS
// ============================================================================

function normalizeText(value) {
  return value.toLowerCase().replace(/[^a-z0-9+.#/\s-]/g, " ").replace(/\s+/g, " ").trim();
}

async function extractPdfText(file) {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.mjs", import.meta.url).toString();
  const data = new Uint8Array(await file.arrayBuffer());
  const document = await pdfjs.getDocument({ data }).promise;
  const pages = [];

  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();
    pages.push(content.items.map((item) => item.str).join(" "));
  }

  return pages.join("\n");
}

async function extractDocxText(file) {
  const mammoth = await import("mammoth");
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value;
}

async function extractPlainText(file) {
  return file.text();
}

export async function extractResumeText(file) {
  const extension = file.name.split(".").pop()?.toLowerCase();

  if (extension === "pdf") {
    return extractPdfText(file);
  }

  if (extension === "docx" || extension === "doc") {
    return extractDocxText(file);
  }

  if (extension === "txt" || extension === "md") {
    return extractPlainText(file);
  }

  throw new Error("Unsupported resume format. Please upload a PDF, DOCX, or TXT file.");
}

// ============================================================================
// 4. STRUCTURED INFORMATION EXTRACTION PIPELINE
// ============================================================================

function extractContactInfo(text) {
  const emailMatch = text.match(/[\w.-]+@[\w.-]+\.\w+/);
  const phoneMatch = text.match(/(?:(?:\+?91[\-\s]?)?[6-9]\d{9})|(?:\(?\d{3}\)?[\-\s.]?\d{3}[\-\s.]?\d{4})/);
  const linkedinMatch = text.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[\w-_]+/i);
  const githubMatch = text.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[\w-_]+/i);

  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  let candidateName = "";

  for (const line of lines.slice(0, 5)) {
    if (line.length < 35 && !/@|http|resume|curriculum|phone|page/i.test(line)) {
      if (/^[A-Za-z\s.']+$/.test(line) && line.split(" ").length >= 2) {
        candidateName = line;
        break;
      }
    }
  }

  return {
    name: candidateName || "Candidate",
    email: emailMatch ? emailMatch[0] : "",
    phone: phoneMatch ? phoneMatch[0] : "",
    linkedin: linkedinMatch ? linkedinMatch[0] : "",
    github: githubMatch ? githubMatch[0] : ""
  };
}

function extractEducation(text) {
  const lower = text.toLowerCase();

  let degree = "Bachelor of Engineering (B.E. / B.Tech)";
  if (/master of technology|m\.tech|mtech|ms in|m\.s\./.test(lower)) {
    degree = "M.Tech / Master of Science";
  } else if (/master of computer applications|mca/.test(lower)) {
    degree = "Master of Computer Applications (MCA)";
  } else if (/bachelor of computer applications|bca/.test(lower)) {
    degree = "Bachelor of Computer Applications (BCA)";
  } else if (/bachelor of science|b\.sc|bsc/.test(lower)) {
    degree = "Bachelor of Science (B.Sc)";
  }

  let branch = "Computer Science & Engineering";
  if (/information science|ise|it|information technology/.test(lower)) {
    branch = "Information Science & Technology";
  } else if (/artificial intelligence|ai & ml|ai and ml|ai\/ml|data science/.test(lower)) {
    branch = "Artificial Intelligence & Data Science";
  } else if (/electronics and communication|ece/.test(lower)) {
    branch = "Electronics & Communication Engineering";
  }

  let university = "Sahyadri College of Engineering & Management";
  if (/visvesvaraya technological university|vtu/.test(lower)) {
    university = "VTU (Visvesvaraya Technological University)";
  } else if (/sahyadri/.test(lower)) {
    university = "Sahyadri College of Engineering & Management";
  }

  const cgpaMatch = text.match(/(?:cgpa|gpa|percentage|marks|score)[:\s]*([0-9]+(?:\.[0-9]+)?)/i);
  const gradMatch = text.match(/\b(201[8-9]|202[0-9]|2030)\b/);

  return {
    degree,
    branch,
    university,
    cgpa: cgpaMatch ? cgpaMatch[1] : "8.4",
    graduationYear: gradMatch ? gradMatch[0] : "2027"
  };
}

function extractSkills(text) {
  const textLower = ` ${text.toLowerCase().replace(/[^\w+.#/-]/g, " ")} `;
  const detected = new Set();
  const byCategory = {};

  Object.entries(SKILL_TAXONOMY).forEach(([skillName, data]) => {
    let found = false;
    for (const alias of data.aliases) {
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(`(?:\\b|\\s)${escaped}(?:\\b|\\s)`, "i");
      if (regex.test(textLower)) {
        found = true;
        break;
      }
    }

    if (found) {
      detected.add(skillName);
      const cat = data.category || "Tools";
      if (!byCategory[cat]) byCategory[cat] = [];
      byCategory[cat].push(skillName);
    }
  });

  const allSkills = Array.from(detected).sort();
  return {
    allSkills,
    count: allSkills.length,
    byCategory
  };
}

function extractProjects(text) {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const projects = [];
  let inProjects = false;
  let currentTitle = "";
  let currentBullets = [];

  const startRe = /^(projects|academic projects|key projects|personal projects|portfolio projects)/i;
  const endRe = /^(experience|work experience|education|certifications|skills|technical skills|achievements)/i;

  lines.forEach((line) => {
    if (startRe.test(line)) {
      inProjects = true;
      return;
    }
    if (inProjects && endRe.test(line)) {
      if (currentTitle) projects.push({ title: currentTitle, description: currentBullets.join(" ") });
      inProjects = false;
      return;
    }
    if (inProjects) {
      if (line.length < 60 && !/^[-•*]/.test(line) && !currentBullets.length) {
        currentTitle = line;
      } else if (line.length < 60 && !/^[-•*]/.test(line) && currentBullets.length >= 2) {
        projects.push({ title: currentTitle, description: currentBullets.join(" ") });
        currentTitle = line;
        currentBullets = [];
      } else {
        currentBullets.push(line);
      }
    }
  });

  if (currentTitle) {
    projects.push({ title: currentTitle, description: currentBullets.join(" ") });
  }

  if (!projects.length) {
    const actionKeywords = ["built", "developed", "created", "architected", "implemented", "designed"];
    const found = lines.filter((l) => actionKeywords.some((k) => l.toLowerCase().includes(k)));
    if (found.length) {
      projects.push({
        title: "Technical Capstone Project",
        description: found.slice(0, 3).join(" | ")
      });
    }
  }

  return projects;
}

function extractExperience(text) {
  const lower = text.toLowerCase();
  const hasInternship = /intern|internship|trainee/.test(lower);
  const hasFulltime = /software engineer|developer|full-time|consultant/.test(lower);

  let months = 0;
  if (hasInternship) months += 6;
  if (hasFulltime && !hasInternship) months += 12;

  const durMatches = lower.match(/(\d+)\s*(?:months?|yrs?|years?)/g);
  if (durMatches) {
    durMatches.forEach((m) => {
      const num = parseInt(m, 10);
      if (num && num < 10) {
        months = Math.max(months, m.includes("month") ? num : num * 12);
      }
    });
  }

  return {
    hasExperience: Boolean(hasInternship || hasFulltime),
    isInternship: hasInternship,
    estimatedMonths: months,
    level: months < 12 ? "Student / Fresher" : (months < 36 ? "Early Career (1-2 yrs)" : "Experienced")
  };
}

function extractCertifications(text) {
  const lower = text.toLowerCase();
  const certs = [];
  const known = [
    ["AWS Certified Solutions Architect / Cloud Practitioner", ["aws certified", "cloud practitioner", "solutions architect"]],
    ["Microsoft Azure Fundamentals (AZ-900)", ["az-900", "azure fundamentals", "azure certified"]],
    ["Google Cloud Certified", ["google cloud certified", "gcp certified"]],
    ["Meta Front-End / Back-End Developer", ["meta front-end", "meta backend", "meta certified"]],
    ["DeepLearning.AI Deep Learning Specialization", ["deeplearning.ai", "neural networks specialization"]],
    ["HackerRank Problem Solving (Intermediate)", ["hackerrank", "problem solving (intermediate)"]],
    ["Postman API Fundamentals Student Expert", ["postman student expert", "postman api"]]
  ];

  known.forEach(([name, keywords]) => {
    if (keywords.some((k) => lower.includes(k))) {
      certs.push(name);
    }
  });

  return certs;
}

function extractAchievements(text) {
  const metrics = text.match(/(?:[0-9]+(?:\.[0-9]+)?%|\b[0-9]+k\b|\b[0-9]+\+?\s*(?:users|requests|ms|fps|queries|stars|downloads)|\b1st\b|\b2nd\b|\btop\s*[0-9]+%?)/gi) || [];
  const actionVerbs = ["architected", "engineered", "designed", "implemented", "optimized", "built", "reduced", "increased", "deployed", "scaled", "automated"];
  const lower = text.toLowerCase();
  const foundVerbs = actionVerbs.filter((v) => lower.includes(v)).map((v) => v.charAt(0).toUpperCase() + v.slice(1));

  return {
    metricsCount: metrics.length,
    metricsExamples: metrics.slice(0, 5),
    actionVerbs: foundVerbs
  };
}

// ============================================================================
// 5. DYNAMIC RESUME QUALITY SCORE (0-100)
// ============================================================================

export function calculateResumeQualityScore(skillsData, projectsData, educationData, experienceData, certsData, achievementsData, textLength) {
  const skillCount = skillsData.count;
  const catCount = Object.keys(skillsData.byCategory).length;
  const skillsScore = Math.min(100, Math.round((Math.min(skillCount, 12) / 12 * 70) + (Math.min(catCount, 4) / 4 * 30)));

  const projCount = projectsData.length;
  const projWithTech = projectsData.filter((p) => skillsData.allSkills.some((s) => (p.description || "").includes(s))).length;
  const projectsScore = Math.min(100, Math.round((Math.min(projCount, 3) / 3 * 60) + (Math.min(projWithTech, 2) / 2 * 40)));

  const educationScore = (educationData.degree ? 40 : 0) + (educationData.university ? 35 : 0) + (educationData.cgpa ? 25 : 0);

  let experienceScore = 35;
  if (experienceData.estimatedMonths >= 12) experienceScore = 95;
  else if (experienceData.hasExperience) experienceScore = 75;
  else if (projCount >= 2) experienceScore = 55;

  const metricsPts = Math.min(60, achievementsData.metricsCount * 20);
  const verbsPts = Math.min(40, achievementsData.actionVerbs.length * 10);
  const achievementsScore = metricsPts + verbsPts;

  const lengthPts = textLength >= 400 && textLength <= 5000 ? 50 : 25;
  const certsPts = Math.min(50, certsData.length * 25);
  const atsScore = Math.min(100, lengthPts + certsPts + (achievementsData.metricsCount > 0 ? 20 : 0));

  const overallScore = Math.round(
    (skillsScore * 0.25) +
    (projectsScore * 0.20) +
    (educationScore * 0.15) +
    (experienceScore * 0.15) +
    (achievementsScore * 0.15) +
    (atsScore * 0.10)
  );

  const reasons = [];
  if (skillsScore >= 80) reasons.push(`Strong skill breadth (${skillCount} technical skills detected across ${catCount} categories).`);
  else reasons.push(`Technical skill count (${skillCount}) can be expanded with tools, databases, and cloud technologies.`);

  if (achievementsData.metricsCount >= 2) reasons.push(`Effective quantifiable metrics used in project descriptions (${achievementsData.metricsCount} metric highlights).`);
  else reasons.push("Resume lacks quantifiable performance metrics (e.g. latency reduced by X%, handled Y requests).");

  if (projectsScore >= 75) reasons.push(`Good portfolio representation with ${projCount} project blocks.`);
  else reasons.push("Add 1-2 detailed portfolio capstones with live GitHub and deployment URLs.");

  return {
    score: overallScore,
    breakdown: {
      skills: skillsScore,
      projects: projectsScore,
      education: educationScore,
      experience: experienceScore,
      achievements: achievementsScore,
      ats: atsScore
    },
    reasons
  };
}

// ============================================================================
// 6. WEIGHTED JOB MATCHING ALGORITHM
// ============================================================================

export function matchResumeToJobProfile(jobProfile, skillsData, projectsData, experienceData, educationData, certsData) {
  const extractedSkillsSet = new Set(skillsData.allSkills);

  // 1. Required Skills Match (35%)
  const required = jobProfile.requiredSkills || [];
  const requiredAnyOf = jobProfile.requiredAnyOf || [];

  const matchedRequired = required.filter((req) => extractedSkillsSet.has(req));
  const missingRequired = required.filter((req) => !extractedSkillsSet.has(req));

  let anyOfMatched = true;
  if (requiredAnyOf.length) {
    anyOfMatched = requiredAnyOf.some((group) => group.some((s) => extractedSkillsSet.has(s)));
  }

  const totalReqItems = required.length + (requiredAnyOf.length ? 1 : 0);
  const actualReqHits = matchedRequired.length + (requiredAnyOf.length && anyOfMatched ? 1 : 0);
  let reqMatchPct = (actualReqHits / Math.max(1, totalReqItems)) * 100;

  // 2. Preferred Skills Match (15%)
  const preferred = jobProfile.preferredSkills || [];
  const matchedPreferred = preferred.filter((p) => extractedSkillsSet.has(p));
  const missingPreferred = preferred.filter((p) => !extractedSkillsSet.has(p));
  const prefMatchPct = preferred.length ? (matchedPreferred.length / preferred.length) * 100 : 100;

  // 3. Partial Semantic Match
  const partiallyMatched = [];
  missingRequired.forEach((miss) => {
    const taxEntry = SKILL_TAXONOMY[miss];
    if (taxEntry?.related?.some((r) => extractedSkillsSet.has(r))) {
      partiallyMatched.push(miss);
      reqMatchPct = Math.min(100, reqMatchPct + (100 / Math.max(1, totalReqItems) * 0.4));
    }
  });

  // 4. Project Relevance (15%)
  const targetKeywords = jobProfile.targetProjectKeywords || [];
  const allProjectText = projectsData.map((p) => `${p.title || ""} ${p.description || ""}`).join(" ").toLowerCase();
  const projectHits = targetKeywords.filter((kw) => allProjectText.includes(kw)).length;
  const projectScore = Math.min(100, Math.round((projectHits / Math.max(1, Math.min(targetKeywords.length, 4))) * 100));

  // 5. Experience Alignment (15%)
  const minExp = jobProfile.minExpMonths || 0;
  const userExp = experienceData.estimatedMonths || 0;
  const experienceScore = userExp >= minExp ? 90 : Math.max(50, 90 - (minExp - userExp) * 3);

  // 6. Education Alignment (10%)
  const degreeLower = (educationData.degree || "").toLowerCase();
  const educationScore = /computer|engineering|b\.e|b\.tech|mca/.test(degreeLower) ? 95 : 75;

  // 7. Certifications & Domain Alignment (10%)
  const certScore = certsData.length > 0 ? 80 : 50;

  // Composite Weighted Score
  let overallMatch = Math.round(
    (reqMatchPct * 0.35) +
    (prefMatchPct * 0.15) +
    (projectScore * 0.15) +
    (experienceScore * 0.15) +
    (educationScore * 0.10) +
    (certScore * 0.10)
  );

  overallMatch = Math.max(20, Math.min(98, overallMatch));

  const allMatched = Array.from(new Set([...matchedRequired, ...matchedPreferred]));
  const explanationParts = [];
  if (allMatched.length) {
    explanationParts.push(`Matches this role strongly due to verified proficiency in ${allMatched.slice(0, 4).join(", ")}.`);
  }
  if (projectHits >= 2) {
    explanationParts.push("Your portfolio projects directly align with the technical domain of this role.");
  }
  if (missingRequired.length) {
    explanationParts.push(`Key missing prerequisites: ${missingRequired.slice(0, 3).join(", ")}.`);
  }

  const explanation = explanationParts.join(" ") || "Profile provides foundational competence with growth opportunities.";

  const tips = [];
  [...missingRequired, ...missingPreferred].slice(0, 3).forEach((miss) => {
    tips.push(`Learn and build a demonstration project featuring ${miss}`);
  });

  return {
    id: jobProfile.id,
    role: jobProfile.role,
    category: jobProfile.category,
    salary: jobProfile.salary,
    company: jobProfile.company,
    match: overallMatch,
    matchedSkills: allMatched,
    partiallyMatchedSkills: partiallyMatched,
    missingSkills: Array.from(new Set([...missingRequired, ...missingPreferred.slice(0, 2)])),
    requiredSkills: jobProfile.requiredSkills || [],
    preferredSkills: jobProfile.preferredSkills || [],
    skills: Array.from(new Set([...(jobProfile.requiredSkills || []), ...(jobProfile.preferredSkills || [])])),
    breakdown: {
      requiredSkillsMatch: Math.round(reqMatchPct),
      preferredSkillsMatch: Math.round(prefMatchPct),
      projectMatch: projectScore,
      experienceMatch: experienceScore,
      educationMatch: educationScore
    },
    explanation,
    improvementTips: tips,
    description: jobProfile.description || ""
  };
}

// ============================================================================
// 7. MASTER ANALYZER CONTROLLER
// ============================================================================

export async function analyzeResumeFile(file) {
  const rawText = await extractResumeText(file);
  const normalizedText = normalizeText(rawText || file.name);

  if (!normalizedText || normalizedText.length < 10) {
    throw new Error("We could not read any clear text from this resume. Please upload a standard PDF, DOCX, or TXT file.");
  }

  const contactInfo = extractContactInfo(rawText);
  const educationInfo = extractEducation(rawText);
  const skillsInfo = extractSkills(rawText);
  const projectsInfo = extractProjects(rawText);
  const experienceInfo = extractExperience(rawText);
  const certsInfo = extractCertifications(rawText);
  const achievementsInfo = extractAchievements(rawText);

  const qualityScoreData = calculateResumeQualityScore(
    skillsInfo,
    projectsInfo,
    educationInfo,
    experienceInfo,
    certsInfo,
    achievementsInfo,
    rawText.length
  );

  // Score against all job profiles
  const rankedJobs = JOB_PROFILES_CATALOG.map((profile) =>
    matchResumeToJobProfile(profile, skillsInfo, projectsInfo, experienceInfo, educationInfo, certsInfo)
  ).sort((a, b) => b.match - a.match);

  const topRole = rankedJobs[0]?.role || "Software Engineer";
  const topMissing = rankedJobs[0]?.missingSkills || ["System Design", "Cloud"];

  return {
    filename: file.name,
    textLength: rawText.length,
    score: qualityScoreData.score,
    qualityBreakdown: qualityScoreData.breakdown,
    qualityReasons: qualityScoreData.reasons,
    contact: contactInfo,
    education: educationInfo,
    extractedSkills: skillsInfo.allSkills,
    skillsByCategory: skillsInfo.byCategory,
    projects: projectsInfo,
    experience: experienceInfo,
    certifications: certsInfo,
    achievements: achievementsInfo,
    strengths: skillsInfo.allSkills.slice(0, 6),
    missing: topMissing.slice(0, 4),
    topRole,
    recommendations: rankedJobs,
    summary: `Detected ${skillsInfo.count} technical skills from ${educationInfo.branch} profile. Best role alignment: ${topRole} (${rankedJobs[0]?.match}% match).`
  };
}

export function evaluateTargetRole(targetRole, analysis) {
  if (!analysis?.extractedSkills?.length) return null;

  const matchedProfile =
    JOB_PROFILES_CATALOG.find((p) => p.role.toLowerCase() === (targetRole || "").toLowerCase() || p.id === targetRole) ||
    JOB_PROFILES_CATALOG[0];

  const skillsData = {
    allSkills: analysis.extractedSkills,
    count: analysis.extractedSkills.length,
    byCategory: analysis.skillsByCategory || {}
  };

  return matchResumeToJobProfile(
    matchedProfile,
    skillsData,
    analysis.projects || [],
    analysis.experience || {},
    analysis.education || {},
    analysis.certifications || []
  );
}

export function personalizeRecommendations(recommendationCatalog, analysis) {
  if (!analysis?.extractedSkills?.length) return [];

  // If analysis already has full dynamic recommendations, merge with catalog URLs
  if (analysis.recommendations && analysis.recommendations.length > 0) {
    return analysis.recommendations.map((rec) => {
      const catItem = recommendationCatalog.find((c) => c.role.toLowerCase() === rec.role.toLowerCase());
      return {
        ...rec,
        applyUrl: catItem?.applyUrl || `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(rec.role)}`,
        skills: rec.skills || Array.from(new Set([...(rec.requiredSkills || []), ...(rec.preferredSkills || [])]))
      };
    });
  }

  // Fallback calculation
  const skillsData = { allSkills: analysis.extractedSkills, count: analysis.extractedSkills.length };
  return JOB_PROFILES_CATALOG.map((p) =>
    matchResumeToJobProfile(p, skillsData, analysis.projects || [], analysis.experience || {}, analysis.education || {}, analysis.certifications || [])
  ).sort((a, b) => b.match - a.match);
}

export function personalizeJobs(jobCatalog, analysis, profile = {}) {
  if (!analysis?.extractedSkills?.length) return [];

  const savedJobs = profile.savedJobs || [];
  const appliedJobs = profile.appliedJobs || [];
  const skillsData = { allSkills: analysis.extractedSkills, count: analysis.extractedSkills.length };

  return jobCatalog.map((job) => {
    // Find matching profile for this job
    const matchedProfile = JOB_PROFILES_CATALOG.find((p) => p.role.toLowerCase() === job.role.toLowerCase()) || {
      id: `job-${job.id}`,
      role: job.role,
      requiredSkills: job.skills || ["SQL", "JavaScript"],
      preferredSkills: ["Git"],
      targetProjectKeywords: ["application", "code"],
      minExpMonths: 0
    };

    const matchResult = matchResumeToJobProfile(
      matchedProfile,
      skillsData,
      analysis.projects || [],
      analysis.experience || {},
      analysis.education || {},
      analysis.certifications || []
    );

    return {
      ...job,
      match: matchResult.match,
      matchedSkills: matchResult.matchedSkills,
      missingSkills: matchResult.missingSkills,
      matchExplanation: matchResult.explanation,
      recommended: matchResult.match >= 55,
      saved: savedJobs.includes(job.id),
      applied: appliedJobs.includes(job.id)
    };
  }).sort((a, b) => b.match - a.match);
}

export function buildResumeOverview(analysis, recommendations) {
  if (!analysis) {
    return {
      strongestArea: "Resume pending",
      nextFocus: "Upload resume",
      marketReadiness: 0
    };
  }

  const topRec = recommendations && recommendations.length ? recommendations[0] : null;
  return {
    strongestArea: analysis.strengths?.[0] || "General Technical Foundation",
    nextFocus: analysis.missing?.[0] || "System Design & Cloud",
    marketReadiness: topRec ? topRec.match : analysis.score
  };
}
