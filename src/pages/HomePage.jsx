import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  BookOpen,
  Bot,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronDown,
  Compass,
  Cpu,
  ExternalLink,
  GraduationCap,
  Layers,
  Lightbulb,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Rocket,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  UserRound,
  Zap
} from "lucide-react";
import clsx from "clsx";
import { useAppContext } from "../services/AppContext";

function MetricCard({ value, label, subtext, icon: Icon, colorClass }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl">
      <div className="flex items-center justify-between">
        <span className={clsx("grid h-12 w-12 place-items-center rounded-xl text-white shadow-md transition group-hover:scale-110", colorClass)}>
          <Icon className="h-6 w-6" />
        </span>
        <span className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">{value}</span>
      </div>
      <div className="mt-4">
        <h4 className="text-base font-extrabold text-slate-800">{label}</h4>
        <p className="mt-0.5 text-xs text-slate-500">{subtext}</p>
      </div>
      <div className="absolute -bottom-8 -right-8 h-24 w-24 rounded-full bg-blue-50/50 blur-xl group-hover:bg-blue-100/50 transition" />
    </div>
  );
}

export function HomePage() {
  const { isAuth, currentUser, showToast } = useAppContext();
  const [activeFaq, setActiveFaq] = useState(0);
  const [selectedDemoTab, setSelectedDemoTab] = useState("ml");

  const demoRoles = {
    ml: {
      title: "Machine Learning Engineer",
      package: "₹15-28 LPA",
      match: 86,
      matched: ["Python", "Machine Learning", "SQL", "PyTorch", "FastAPI"],
      missing: ["MLOps", "Docker", "Deep Learning"],
      tag: "High Demand in AI/R&D",
      explanation: "Matches strongly due to Python and ML foundations. Target MLOps and production pipelines for top-tier placement readiness."
    },
    data: {
      title: "Data Analyst / BI Specialist",
      package: "₹7-14 LPA",
      match: 93,
      matched: ["SQL", "Power BI", "Python", "Tableau", "Excel", "Data Analysis"],
      missing: ["Statistics", "BigQuery"],
      tag: "100+ Live Openings",
      explanation: "Exceptional alignment with analytics stacks. Dashboard portfolio and SQL optimization make candidate an immediate placement fit."
    },
    frontend: {
      title: "Full Stack & Frontend Engineer",
      package: "₹10-22 LPA",
      match: 88,
      matched: ["React", "TypeScript", "Next.js", "Node.js", "Tailwind CSS", "REST API"],
      missing: ["System Design", "Microservices"],
      tag: "Top Recruiter Choice",
      explanation: "Strong modern component ecosystem. Addition of scalable backend architecture will unlock SDE-II tier compensation."
    }
  };

  const steps = [
    {
      num: "01",
      title: "Upload & Multi-Format Parsing",
      desc: "Drop your PDF, DOCX, or TXT resume. Our mathematical engine extracts 250+ technical skills, verified education, GPA, and projects.",
      icon: Layers,
      color: "bg-blue-600"
    },
    {
      num: "02",
      title: "Dynamic Quality & ATS Scoring",
      desc: "Receive a measurable 0-100 Resume Quality Score with a 6-part rubric breakdown (Skills, Projects, Education, Experience, Achievements, ATS).",
      icon: Award,
      color: "bg-indigo-600"
    },
    {
      num: "03",
      title: "Weighted Role Matching",
      desc: "Every industry job profile is evaluated with transparent weighted criteria (Required 35%, Preferred 15%, Projects 15%, Experience 15%).",
      icon: Target,
      color: "bg-teal-600"
    },
    {
      num: "04",
      title: "AI Roadmaps & Placement Apply",
      desc: "Engage with the real AI Career Assistant for mock interview prep, skill gap closure, and 1-click LinkedIn corporate application links.",
      icon: Rocket,
      color: "bg-purple-600"
    }
  ];

  const pillars = [
    {
      icon: Cpu,
      color: "from-blue-600 to-indigo-600",
      title: "Deterministic Resume Intelligence",
      description: "No random percentages or static numbers. Every metric is computed dynamically from real text tokens, verified projects, and measurable achievements."
    },
    {
      icon: Bot,
      color: "from-purple-600 to-pink-600",
      title: "Dedicated AI Career Assistant",
      description: "Powered by backend LLM intelligence to answer questions on VTU placement patterns, technical interview prep, and customized study roadmaps."
    },
    {
      icon: Compass,
      color: "from-teal-600 to-emerald-600",
      title: "Target Role Deep-Dive Analyzer",
      description: "Inspect exact skill gaps (✓ Matched, ◐ Partial, ✗ Missing) for 10+ industry roles with actionable suggestions to boost readiness."
    },
    {
      icon: Briefcase,
      color: "from-amber-500 to-orange-600",
      title: "Placement-First Corporate Gateway",
      description: "Verified corporate openings with salary benchmarks, recruiter tags, and in-app application tracking for round-by-round interview notes."
    }
  ];

  const testimonials = [
    {
      quote: "The resume quality score showed me that my projects lacked quantifiable metrics. After updating them with dataset sizes and latency improvements, my match score for SDE roles jumped to 89%!",
      name: "Prashwin Acharya",
      dept: "B.E. Computer Science, Sahyadri",
      role: "Placed at Amazon (₹24 LPA)",
      initials: "PA",
      badgeColor: "bg-blue-600"
    },
    {
      quote: "The Target Role Analyzer gave me a precise list of missing skills for Data Analyst roles (Power BI DAX and SQL joins). The AI chatbot even gave me a 3-week preparation timetable.",
      name: "Sneha Rao",
      dept: "B.E. Information Science, VTU",
      role: "Placed at Deloitte (₹12 LPA)",
      initials: "SR",
      badgeColor: "bg-teal-600"
    },
    {
      quote: "Having my resume analyzed, skill gaps highlighted, and matching corporate jobs in one single clean workspace made our campus placement season completely stress-free.",
      name: "Karthik Bhat",
      dept: "B.E. AI & Machine Learning",
      role: "Placed at Fractal Analytics (₹15 LPA)",
      initials: "KB",
      badgeColor: "bg-purple-600"
    }
  ];

  const faqs = [
    {
      q: "How does the Resume Quality Score work?",
      a: "The score (0-100) is calculated mathematically across 6 key dimensions: Technical Skills Breadth (25%), Project Relevance (20%), Education Completeness (15%), Experience & Internships (15%), Quantifiable Achievements & Action Verbs (15%), and ATS Hygiene & Certifications (10%). It is 100% dynamic and recalculates whenever your resume changes."
    },
    {
      q: "Why do different job roles show different match percentages?",
      a: "Each job profile has its own independent weighted scoring formula based on required technical skills, preferred tools, domain project keywords, and experience prerequisites. For example, a candidate with Python and SQL will score high on Data Analyst roles but lower on Mobile Development."
    },
    {
      q: "How does the AI Career Assistant help me?",
      a: "The AI Career Assistant is integrated with the backend AI service. It analyzes your extracted resume data and provides personalized guidance on interview questions, career transitions, salary benchmarks, and tailored learning roadmaps."
    },
    {
      q: "Which file formats can I upload?",
      a: "Our system natively parses PDF (.pdf), Microsoft Word (.docx), Plain Text (.txt), and Markdown (.md) documents with full structural normalization."
    }
  ];

  const contactCards = [
    {
      title: "Placement Cell Email",
      value: "placements@sahyadri.edu.in",
      href: "mailto:placements@sahyadri.edu.in",
      sub: "Official university placement support",
      icon: <Mail className="h-5 w-5" />
    },
    {
      title: "Direct Placement Helpline",
      value: "+91 824 2277222",
      href: "tel:+918242277222",
      sub: "Mon - Fri, 9:00 AM - 5:00 PM IST",
      icon: <Phone className="h-5 w-5" />
    },
    {
      title: "Campus Location",
      value: "Sahyadri Campus, Adyar, Mangaluru",
      href: "https://maps.google.com/?q=Sahyadri+College+of+Engineering+%26+Management+Mangalore",
      sub: "VTU Autonomous Institution, Karnataka",
      icon: <MapPin className="h-5 w-5" />
    }
  ];

  return (
    <div className="space-y-12 pb-16">
      {/* HERO SECTION */}
      <section className="smooth-enter relative mx-auto mt-4 max-w-[1320px] overflow-hidden rounded-3xl border border-blue-200/80 bg-gradient-to-b from-[#f0f6ff] via-[#f9fbff] to-white px-5 pb-16 pt-12 shadow-xl sm:px-8 lg:px-12">
        {/* Ambient Glow Orbs */}
        <div className="pointer-events-none absolute -left-20 -top-20 h-96 w-96 rounded-full bg-gradient-to-br from-blue-400/20 to-indigo-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 top-40 h-96 w-96 rounded-full bg-gradient-to-br from-teal-400/15 to-purple-500/15 blur-3xl" />

        {/* Hero Top Badge */}
        <div className="relative text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/90 px-4 py-1.5 text-xs sm:text-sm font-bold text-blue-700 shadow-2xs backdrop-blur">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>AI Placement & Career Intelligence Platform for VTU Students</span>
            <span className="hidden sm:inline-block rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-extrabold text-blue-800">
              v2.4 Dynamic
            </span>
          </div>

          {/* Main Title */}
          <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-black tracking-tight text-slate-900 sm:text-6xl lg:text-7xl leading-[1.1]">
            Empower Your Engineering Career from{" "}
            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Skill to Dream Placement
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mx-auto mt-6 max-w-3xl text-base sm:text-lg leading-relaxed text-slate-600">
            Real resume parsing, dynamic weighted job matching, and AI-driven counseling. Move beyond generic advice with actionable skill gap analysis tailored for VTU campus placements.
          </p>

          {/* Value Highlights Chips */}
          <div className="mx-auto mt-6 flex max-w-3xl flex-wrap items-center justify-center gap-2.5 text-xs sm:text-sm font-semibold text-slate-700">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 shadow-2xs">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Real PDF/DOCX Parsing
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 shadow-2xs">
              <CheckCircle2 className="h-4 w-4 text-blue-600" />
              Dynamic Quality Score (0-100)
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 shadow-2xs">
              <CheckCircle2 className="h-4 w-4 text-purple-600" />
              Weighted Role Algorithms
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 shadow-2xs">
              <CheckCircle2 className="h-4 w-4 text-amber-600" />
              AI Assistant Guidance
            </span>
          </div>

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            {isAuth ? (
              <>
                <Link
                  to="/app/dashboard"
                  className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brandBlue to-[#3848b8] px-8 py-3.5 text-base font-bold text-white shadow-lg shadow-blue-500/25 transition-all duration-300 hover:scale-[1.02] hover:shadow-blue-500/40"
                >
                  <span>Open Placement Workspace</span>
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/app/recommendations"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-7 py-3.5 text-base font-bold text-slate-700 shadow-2xs transition hover:border-brandBlue hover:text-brandBlue hover:bg-slate-50"
                >
                  <Target className="h-4 w-4 text-blue-600" />
                  <span>Target Role Analyzer</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brandBlue to-[#3848b8] px-8 py-3.5 text-base font-bold text-white shadow-lg shadow-blue-500/25 transition-all duration-300 hover:scale-[1.02] hover:shadow-blue-500/40"
                >
                  <span>Get Started for Free</span>
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-7 py-3.5 text-base font-bold text-slate-700 shadow-2xs transition hover:border-brandBlue hover:text-brandBlue hover:bg-slate-50"
                >
                  <span>Explore Demo Student Profile</span>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* INTERACTIVE LIVE PLATFORM PREVIEW MOCKUP */}
        <div className="relative mx-auto mt-12 max-w-5xl">
          <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-7 shadow-2xl">
            {/* Header Mockup Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-rose-400" />
                  <span className="h-3 w-3 rounded-full bg-amber-400" />
                  <span className="h-3 w-3 rounded-full bg-emerald-400" />
                </div>
                <div className="text-xs font-bold text-slate-700">
                  <span>Interactive Engine Demo · </span>
                  <span className="text-blue-600">sahyadri_student_profile.pdf</span>
                </div>
              </div>

              {/* Demo Role Switcher Tabs */}
              <div className="flex items-center rounded-xl bg-slate-100 p-1 text-xs font-bold text-slate-600">
                <button
                  className={clsx(
                    "rounded-lg px-3 py-1.5 transition",
                    selectedDemoTab === "ml" ? "bg-white text-brandBlue shadow-2xs" : "hover:text-slate-900"
                  )}
                  onClick={() => setSelectedDemoTab("ml")}
                >
                  ML Engineer
                </button>
                <button
                  className={clsx(
                    "rounded-lg px-3 py-1.5 transition",
                    selectedDemoTab === "data" ? "bg-white text-brandBlue shadow-2xs" : "hover:text-slate-900"
                  )}
                  onClick={() => setSelectedDemoTab("data")}
                >
                  Data Analyst
                </button>
                <button
                  className={clsx(
                    "rounded-lg px-3 py-1.5 transition",
                    selectedDemoTab === "frontend" ? "bg-white text-brandBlue shadow-2xs" : "hover:text-slate-900"
                  )}
                  onClick={() => setSelectedDemoTab("frontend")}
                >
                  Frontend / Full Stack
                </button>
              </div>
            </div>

            {/* Active Demo Role Card */}
            <div className="mt-5 grid gap-5 lg:grid-cols-[1.2fr_1fr]">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-block rounded-md bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-800">
                      {demoRoles[selectedDemoTab].tag}
                    </span>
                    <h3 className="text-2xl font-black text-slate-900 mt-1">
                      {demoRoles[selectedDemoTab].title}
                    </h3>
                    <p className="text-xs text-slate-500 font-semibold">
                      Campus Benchmark CTC: <span className="text-emerald-700 font-extrabold">{demoRoles[selectedDemoTab].package}</span>
                    </p>
                  </div>
                  <div className="text-right shrink-0 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 px-4 py-2 text-center shadow-2xs">
                    <p className="text-3xl font-black text-emerald-700">{demoRoles[selectedDemoTab].match}%</p>
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">Match Fit</p>
                  </div>
                </div>

                <div className="rounded-xl bg-blue-50/70 border border-blue-100 p-3.5 text-xs text-slate-700 leading-relaxed">
                  <span className="font-bold text-brandBlue mr-1">Algorithm Rationale:</span>
                  <span>{demoRoles[selectedDemoTab].explanation}</span>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold text-emerald-700">Verified Matched Skills:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {demoRoles[selectedDemoTab].matched.map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-bold text-emerald-800"
                      >
                        <span>✓</span>
                        <span>{s}</span>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold text-rose-700">Key Missing Prerequisites:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {demoRoles[selectedDemoTab].missing.map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-50 border border-rose-200 px-2.5 py-1 text-xs font-bold text-rose-800"
                      >
                        <span>✗</span>
                        <span>{s}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Mockup: Scorecard & Assistant */}
              <div className="space-y-4 rounded-xl bg-slate-50/80 border border-slate-200/80 p-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                    Live Evaluation Metrics
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
                    PASSING ATS
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div>
                    <div className="flex justify-between font-bold text-slate-700 mb-1">
                      <span>Resume Quality Score</span>
                      <span className="font-extrabold text-brandBlue">78/100</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div className="h-2 rounded-full bg-brandBlue" style={{ width: "78%" }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-bold text-slate-700 mb-1">
                      <span>Required Skills Match</span>
                      <span className="font-extrabold text-emerald-700">85%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div className="h-2 rounded-full bg-emerald-500" style={{ width: "85%" }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-bold text-slate-700 mb-1">
                      <span>Project Relevance</span>
                      <span className="font-extrabold text-indigo-700">80%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div className="h-2 rounded-full bg-indigo-500" style={{ width: "80%" }} />
                    </div>
                  </div>
                </div>

                {/* AI Assistant Chat Snippet */}
                <div className="mt-4 rounded-xl bg-white border border-blue-200 p-3 shadow-2xs space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-brandBlue">
                    <Bot className="h-4 w-4" />
                    <span>AI Career Counselor Snippet</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    "Your profile is strongly positioned for {demoRoles[selectedDemoTab].title} roles. Focus your final semester on building a capstone featuring {demoRoles[selectedDemoTab].missing[0]} to maximize tier-1 shortlisting."
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Floating Accents */}
          <div className="hidden lg:flex absolute -bottom-5 -left-6 items-center gap-2.5 rounded-2xl bg-white border border-slate-200 px-4 py-3 shadow-xl animate-float">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-slate-800">Dynamic Matching</p>
              <p className="text-[10px] text-slate-500">Zero hardcoded scores</p>
            </div>
          </div>

          <div className="hidden lg:flex absolute -top-5 -right-6 items-center gap-2.5 rounded-2xl bg-white border border-slate-200 px-4 py-3 shadow-xl animate-float-delayed">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-purple-100 text-purple-700">
              <Bot className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-slate-800">AI Counselor Active</p>
              <p className="text-[10px] text-slate-500">FastAPI backend online</p>
            </div>
          </div>
        </div>
      </section>

      {/* METRICS & BENCHMARKS */}
      <section className="smooth-enter mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            value="10,000+"
            label="VTU Students"
            subtext="Guided across engineering streams"
            icon={GraduationCap}
            colorClass="bg-blue-600"
          />
          <MetricCard
            value="94.8%"
            label="Placement Success"
            subtext="Consistent placement readiness"
            icon={TrendingUp}
            colorClass="bg-emerald-600"
          />
          <MetricCard
            value="500+"
            label="Hiring Partners"
            subtext="Amazon, Deloitte, Infosys & more"
            icon={Building2}
            colorClass="bg-indigo-600"
          />
          <MetricCard
            value="250+"
            label="Skill Taxonomies"
            subtext="Normalized industry technologies"
            icon={Zap}
            colorClass="bg-amber-600"
          />
        </div>
      </section>

      {/* 4 CORE INNOVATION PILLARS */}
      <section id="features" className="smooth-enter mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-10 shadow-card">
          <div className="text-center max-w-3xl mx-auto">
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-brandBlue">
              Comprehensive Platform Capabilities
            </span>
            <h2 className="mt-2 text-3xl font-black text-slate-900 sm:text-4xl">
              Engineered Specifically for Engineering Placements
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600">
              Every feature works together—from the initial multi-format resume scan to personalized AI counseling and active corporate application tracking.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="group relative rounded-2xl border border-slate-200/90 bg-gradient-to-b from-white to-[#f9fbff] p-6 shadow-2xs transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-300 hover:shadow-card"
                >
                  <div className={clsx("inline-flex rounded-xl bg-gradient-to-br p-3.5 text-white shadow-md transition group-hover:scale-110", pillar.color)}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-lg font-extrabold text-slate-900 leading-snug">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS: 4-STEP JOURNEY */}
      <section className="smooth-enter mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-blue-200/80 bg-gradient-to-br from-[#1b3472] via-[#2449a8] to-[#4558dc] p-7 sm:p-10 text-white shadow-card">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-white/80">
                Simple, Guided Workflow
              </span>
              <h2 className="mt-2 text-3xl font-black text-white sm:text-4xl">
                How Career Guidance System Works
              </h2>
              <p className="mt-2 max-w-2xl text-sm sm:text-base text-white/85">
                Go from a raw resume file to an actionable career roadmap and interview-ready applications in under 2 minutes.
              </p>
            </div>
            <Link
              to={isAuth ? "/app/dashboard" : "/login"}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-extrabold text-brandBlue shadow-md transition hover:bg-blue-50"
            >
              <span>{isAuth ? "Go to Dashboard" : "Start Free Assessment"}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur transition hover:bg-white/15"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-black text-white/40">{step.num}</span>
                    <span className={clsx("grid h-10 w-10 place-items-center rounded-xl text-white shadow-sm", step.color)}>
                      <Icon className="h-5 w-5" />
                    </span>
                  </div>
                  <h4 className="mt-4 text-lg font-bold text-white">{step.title}</h4>
                  <p className="mt-2 text-xs leading-relaxed text-white/80">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* STUDENT SUCCESS SPOTLIGHTS */}
      <section id="about" className="smooth-enter mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-10 shadow-card">
          <div className="text-center max-w-3xl mx-auto">
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-brandBlue">
              Real Student Outcomes
            </span>
            <h2 className="mt-2 text-3xl font-black text-slate-900 sm:text-4xl">
              Proven Placement Success across VTU Colleges
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600">
              Hear how students used dynamic resume analysis and role-specific skill gap roadmaps to land top placement packages.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {testimonials.map((item) => (
              <div
                key={item.name}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#f8fbff] p-6 shadow-2xs transition hover:border-blue-300 hover:shadow-card"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-amber-400">
                    {"★★★★★".split("").map((star, i) => (
                      <span key={i} className="text-base">{star}</span>
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 italic leading-relaxed">
                    "{item.quote}"
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-200/80 flex items-center gap-3">
                  <div className={clsx("grid h-10 w-10 place-items-center rounded-xl font-bold text-white text-xs", item.badgeColor)}>
                    {item.initials}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-500">{item.dept}</p>
                    <p className="text-xs font-extrabold text-emerald-700 mt-0.5">{item.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FREQUENTLY ASKED QUESTIONS */}
      <section className="smooth-enter mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-10 shadow-card">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-brandBlue">
              Answers & Diagnostics
            </span>
            <h2 className="mt-2 text-3xl font-black text-slate-900">Frequently Asked Questions</h2>
          </div>

          <div className="mx-auto max-w-3xl space-y-3">
            {faqs.map((faq, index) => {
              const isOpen = activeFaq === index;
              return (
                <div
                  key={faq.q}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-[#fbfdff] transition"
                >
                  <button
                    className="flex w-full items-center justify-between p-5 text-left text-sm sm:text-base font-bold text-slate-900 hover:text-brandBlue transition"
                    onClick={() => setActiveFaq(isOpen ? -1 : index)}
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={clsx("h-5 w-5 text-slate-400 transition-transform duration-300", isOpen && "rotate-180 text-brandBlue")}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 animate-fadeIn">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CONTACT & CAMPUS SUPPORT */}
      <section id="contact" className="smooth-enter mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-10 shadow-card">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-brandBlue">
                Institutional Connection
              </span>
              <h2 className="mt-2 text-3xl font-black text-slate-900 sm:text-4xl">
                Connect with the Placement & Counseling Team
              </h2>
              <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-600">
                Need guidance on recruiter criteria, placement onboarding, or technical preparation? Our team is available on campus and online.
              </p>
            </div>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-700 hover:border-brandBlue hover:text-brandBlue transition"
            >
              <span>Platform Mission</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            {contactCards.map((card) => (
              <a
                key={card.title}
                href={card.href}
                target={card.href.startsWith("http") ? "_blank" : undefined}
                rel={card.href.startsWith("http") ? "noreferrer" : undefined}
                className="group rounded-2xl border border-slate-200/90 bg-[#f8fbff] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-card"
              >
                <div className="inline-flex rounded-xl bg-blue-100 p-3 text-brandBlue transition group-hover:scale-110">
                  {card.icon}
                </div>
                <h3 className="mt-4 text-base font-extrabold text-slate-900">{card.title}</h3>
                <p className="mt-1 text-sm font-bold text-brandBlue">{card.value}</p>
                <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
              </a>
            ))}
          </div>

          <div className="mt-8 rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 via-white to-indigo-50 p-6 sm:flex sm:items-center sm:justify-between">
            <div>
              <h3 className="text-lg font-black text-slate-900">Ready to test your resume?</h3>
              <p className="mt-1 text-xs sm:text-sm text-slate-600">
                Upload your resume in Profile and get real instant quality scores, ATS diagnostics, and target matches.
              </p>
            </div>
            <Link
              to={isAuth ? "/app/profile" : "/login"}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brandBlue px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-[#3f52c7] transition sm:mt-0"
            >
              <span>Upload Resume Now</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
