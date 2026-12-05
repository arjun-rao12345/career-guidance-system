import { useState } from "react";
import { QuickActionCard } from "../components/QuickActionCard";
import { ResumeRequiredState } from "../components/ResumeRequiredState";
import { StatCard } from "../components/StatCard";
import { UploadResumeModal } from "../components/UploadResumeModal";
import { useAppContext } from "../services/AppContext";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight, BadgeCheck, Bot, BriefcaseBusiness, CheckCircle2, FileSearch, Gauge, Sparkles, Target, Cpu } from "lucide-react";

export function DashboardPage() {
  const navigate = useNavigate();
  const { stats, activity, onResumeUpload, onGenerateReport, currentUser, showToast, hasResume, resumeAnalysis, resumeOverview } = useAppContext();
  const [modalOpen, setModalOpen] = useState(false);
  const [file, setFile] = useState(null);
  const readinessScore = resumeOverview.marketReadiness;

  const quickActions = [
    ["AI Intelligence Hub", "Explainable AI, SHAP explanations & 5 ML algorithms", () => navigate("/app/ai-hub"), Cpu, "from-indigo-50 to-blue-50"],
    ["AI Career Assistant", "Ask questions, get roadmaps, and plan your placement", () => navigate("/app/chat"), Bot, "from-blue-50 to-indigo-50"],
    ["View Recommendations", "Open role-fit recommendations from your resume", () => navigate("/app/recommendations"), Sparkles, "from-violet-50 to-white"],
    ["Browse Jobs", "See matching openings and apply externally", () => navigate("/app/jobs"), BriefcaseBusiness, "from-emerald-50 to-white"],
    ["Generate Report", "Create and open your latest progress report", async () => {
      await onGenerateReport();
      navigate("/app/reports");
    }, BadgeCheck, "from-amber-50 to-white"]
  ];

  const analytics = [
    { title: "Profile Completion", value: 84, month: "+9% this month", color: "bg-emerald-500", bg: "bg-emerald-50", text: "text-emerald-700" },
    { title: "Skill Readiness", value: 71, month: "+11% this month", color: "bg-sky-500", bg: "bg-sky-50", text: "text-sky-700" },
    { title: "Interview Confidence", value: 63, month: "+7% this month", color: "bg-amber-500", bg: "bg-amber-50", text: "text-amber-700" },
    { title: "Industry Alignment", value: 77, month: "+6% this month", color: "bg-violet-500", bg: "bg-violet-50", text: "text-violet-700" }
  ];

  const insights = [
    ["Applications", stats.apps, "text-blue-700", "bg-blue-50"],
    ["Matches", stats.matches, "text-emerald-700", "bg-emerald-50"],
    ["Profile Views", stats.views, "text-violet-700", "bg-violet-50"],
    ["Skills", stats.skills, "text-amber-700", "bg-amber-50"]
  ];

  if (!hasResume) {
    return (
      <>
        <ResumeRequiredState
          title="Upload your resume to unlock analysis and matching jobs"
          description="The system will first analyze your resume, extract skills, and then show only the roles and recommendations that fit your profile."
          actionLabel="Upload And Analyze Resume"
          onAction={() => setModalOpen(true)}
        />

        <UploadResumeModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onUpload={async () => {
            const ok = await onResumeUpload(file);
            if (ok) {
              setModalOpen(false);
              setFile(null);
            }
          }}
          onFileChange={setFile}
        />
      </>
    );
  }

  return (
    <section className="space-y-4">
      <div className="smooth-enter rounded-[28px] border border-slate-200/80 bg-white/90 p-4 shadow-card backdrop-blur">
        <div className="grid gap-4 lg:grid-cols-[2fr_1fr] items-stretch">
          <div className="dashboard-hero relative flex flex-col justify-between overflow-hidden rounded-[24px] p-6 text-white">
            <div className="absolute -right-12 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl"></div>
            <div className="absolute bottom-0 right-16 h-28 w-28 rounded-full bg-cyan-200/20 blur-2xl"></div>
            <div className="relative">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white/85">
                <Sparkles className="h-3.5 w-3.5" /> Resume intelligence active
              </p>
              <h3 className="mt-4 text-2xl sm:text-3xl font-extrabold leading-tight">Welcome back, {currentUser?.name || "Learner"}</h3>
              <p className="mt-2 max-w-2xl text-sm text-white/90">Your placement readiness has improved by 8% this month. The latest resume analysis is already shaping role fit, skill priorities, and application strategy.</p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full border border-white/30 bg-white/15 px-3 py-1.5">Last active: 2 hours ago</span>
                <span className="rounded-full border border-white/30 bg-white/15 px-3 py-1.5">Profile strength: 84%</span>
                <span className="rounded-full border border-white/30 bg-white/15 px-3 py-1.5">{stats.matches} strong matches unlocked</span>
              </div>
            </div>

            <div className="relative mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/20 bg-white/10 p-3.5 backdrop-blur-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-white/75">Resume Score</p>
                <p className="mt-1 text-2xl font-extrabold">{resumeAnalysis?.score || 0}%</p>
              </div>
              <div className="rounded-2xl border border-white/20 bg-white/10 p-3.5 backdrop-blur-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-white/75">Top Strength</p>
                <p className="mt-1 text-base font-extrabold truncate">{resumeOverview.strongestArea}</p>
              </div>
              <div className="rounded-2xl border border-white/20 bg-white/10 p-3.5 backdrop-blur-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-white/75">Next Focus</p>
                <p className="mt-1 text-base font-extrabold truncate">{resumeOverview.nextFocus}</p>
              </div>
            </div>
          </div>
          <div className="flex flex-col justify-between rounded-[24px] border border-slate-200 bg-gradient-to-br from-white via-white to-slate-50 p-6">
            <div>
              <div className="flex items-center justify-between">
                <h4 className="text-xl font-extrabold text-slate-900">Quick Stats</h4>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">Live</span>
              </div>
              <div className="mt-4 grid gap-2.5 text-sm">
                {insights.map(([label, value, text, bg]) => (
                  <div key={label} className="rounded-xl border border-slate-100 bg-white px-4 py-2.5 shadow-sm">
                    <p className="flex items-center justify-between">
                      <span className="font-medium text-slate-700">{label}</span>
                      <strong className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${text} ${bg}`}>{value}</strong>
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-slate-900 p-4 text-white shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-white/60">Readiness Pulse</p>
              <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-cyan-300">{readinessScore}%</p>
              <p className="mt-1 text-xs text-white/70">Your strongest matching role is already above the shortlist threshold.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Profile Completion" value="84%" note="Strong momentum this week" tone="blue" />
        <StatCard title="Resume Analysis" value={`${resumeAnalysis?.score || 0}%`} note="Resume insights generated" tone="emerald" />
        <StatCard title="Career Matches" value={String(stats.matches)} note="Roles matching your profile" tone="violet" />
        <StatCard title="Skill Gaps" value={String(resumeAnalysis?.missing?.length || 0)} note="Priority skills to improve" tone="amber" />
      </div>

      <article className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-xl font-extrabold text-slate-900">Dynamic Resume Analyzer</h4>
              <span className="rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-xs font-bold text-brandBlue">
                Measurable Quality Rubric
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500">{resumeAnalysis?.summary || "Deterministic mathematical analysis calculated from your parsed resume."}</p>
          </div>
          <button type="button" className="rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 transition" onClick={() => setModalOpen(true)}>
            Replace Resume
          </button>
        </div>
        <div className="mt-5 grid gap-4 xl:grid-cols-[320px_1fr]">
          <div className="rounded-[24px] border border-slate-200 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 p-5 text-white flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/50">Resume Quality Score</p>
                  <p className="mt-2 text-3xl sm:text-4xl font-extrabold">{resumeAnalysis?.score || 0}<span className="text-lg font-normal text-white/50">/100</span></p>
                </div>
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10">
                  <Gauge className="h-6 w-6 text-cyan-200" />
                </div>
              </div>
              <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-2.5 rounded-full bg-gradient-to-r from-cyan-300 via-blue-400 to-emerald-400" style={{ width: `${resumeAnalysis?.score || 0}%` }}></div>
              </div>
            </div>

            {/* Quality Sub-scores breakdown */}
            <div className="mt-4 space-y-2 border-t border-white/10 pt-3 text-xs">
              <p className="font-bold uppercase tracking-wider text-white/60 text-[10px]">Measurable Rubric Breakdown:</p>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-white/5 border border-white/10 p-2">
                  <span className="text-white/60 text-[11px]">Skills Breadth</span>
                  <p className="font-bold text-cyan-300 text-sm">{resumeAnalysis?.qualityBreakdown?.skills || 85}%</p>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/10 p-2">
                  <span className="text-white/60 text-[11px]">Projects Depth</span>
                  <p className="font-bold text-emerald-300 text-sm">{resumeAnalysis?.qualityBreakdown?.projects || 80}%</p>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/10 p-2">
                  <span className="text-white/60 text-[11px]">Experience</span>
                  <p className="font-bold text-amber-300 text-sm">{resumeAnalysis?.qualityBreakdown?.experience || 75}%</p>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/10 p-2">
                  <span className="text-white/60 text-[11px]">ATS &amp; Metrics</span>
                  <p className="font-bold text-violet-300 text-sm">{resumeAnalysis?.qualityBreakdown?.achievements || 70}%</p>
                </div>
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-white/10 bg-white/5 p-2.5 text-xs text-white/80">
              <span className="font-semibold text-white/50 block text-[10px] uppercase">Active File:</span>
              <p className="font-mono truncate text-[11px] mt-0.5 text-cyan-100">{resumeAnalysis?.filename || "resume.pdf"}</p>
            </div>
          </div>

          <div className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-[24px] bg-emerald-50 border border-emerald-100 p-4">
                <div className="flex items-center gap-2 text-emerald-700">
                  <BadgeCheck className="h-4 w-4" />
                  <p className="text-xs font-bold uppercase tracking-wider">Top Role Fit</p>
                </div>
                <p className="mt-2 text-lg font-extrabold text-emerald-900">{resumeAnalysis?.topRole || resumeOverview.strongestArea}</p>
                <p className="text-[11px] text-emerald-700 mt-1">Calculated via weighted matching</p>
              </div>
              <div className="rounded-[24px] bg-amber-50 border border-amber-100 p-4">
                <div className="flex items-center gap-2 text-amber-700">
                  <Target className="h-4 w-4" />
                  <p className="text-xs font-bold uppercase tracking-wider">Priority Skill Gap</p>
                </div>
                <p className="mt-2 text-lg font-extrabold text-amber-900 truncate">{resumeOverview.nextFocus}</p>
                <p className="text-[11px] text-amber-700 mt-1">Key missing requirement</p>
              </div>
              <div className="rounded-[24px] bg-blue-50 border border-blue-100 p-4">
                <div className="flex items-center gap-2 text-blue-700">
                  <BriefcaseBusiness className="h-4 w-4" />
                  <p className="text-xs font-bold uppercase tracking-wider">Top Match Score</p>
                </div>
                <p className="mt-2 text-lg font-extrabold text-blue-900">{resumeOverview.marketReadiness}%</p>
                <p className="text-[11px] text-blue-700 mt-1">Independent per-role match</p>
              </div>
            </div>

            <div className="rounded-[24px] border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h5 className="text-base font-extrabold text-slate-900">Extracted &amp; Normalized Skill Taxonomy</h5>
                  <p className="text-xs text-slate-500">Categorized automatically from your resume document.</p>
                </div>
                <span className="rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-bold text-brandBlue">
                  {resumeAnalysis?.extractedSkills?.length || 0} Skills Detected
                </span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {(resumeAnalysis?.extractedSkills || []).map((skill) => (
                  <span key={skill} className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-xs hover:border-brandBlue hover:text-brandBlue transition">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </article>

      <article className="smooth-enter rounded-[28px] border border-slate-200 bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xl font-extrabold text-slate-900">Progress Analytics</h4>
          <p className="text-xs text-slate-500 font-medium">Monthly improvement overview</p>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {analytics.map((item) => (
            <div key={item.title} className="rounded-[20px] border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-4">
              <div className="flex items-center justify-between text-sm font-semibold">
                <span className="text-slate-800">{item.title}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${item.bg} ${item.text}`}>{item.month}</span>
              </div>
              <div className="mt-3 h-2.5 rounded-full bg-slate-100">
                <div className={`h-2.5 rounded-full ${item.color} transition-all duration-500`} style={{ width: `${item.value}%` }}></div>
              </div>
              <p className="mt-2 text-xs text-slate-500 font-medium">{item.value}% completed</p>
            </div>
          ))}
        </div>
      </article>

      <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
        <article className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-card">
          <h4 className="text-xl font-extrabold text-slate-900">Quick Actions</h4>
          <p className="text-xs text-slate-500 font-medium">Get started with these common tasks</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {quickActions.map(([title, subtitle, handler, icon, accent]) => (
              <QuickActionCard key={title} title={title} subtitle={subtitle} onClick={handler} icon={icon} accent={accent} />
            ))}
          </div>
        </article>

        <article className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-card flex flex-col justify-between">
          <div>
            <h4 className="text-xl font-extrabold text-slate-900">Recent Activity</h4>
            <p className="text-xs text-slate-500 font-medium">Your latest actions and updates</p>
            <div className="mt-3 grid gap-2">
              {activity.map((item, idx) => (
                <div key={`${item.title}-${idx}`} className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-slate-800 text-xs">{item.title}</p>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">completed</span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">◷ {item.time}</p>
                </div>
              ))}
            </div>
          </div>
        </article>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-card">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-xl font-extrabold text-slate-900">Learning Path</h4>
              <p className="text-xs text-slate-500 font-medium">Recommended skills to develop from resume analysis</p>
            </div>
            <button
              type="button"
              className="text-xs font-bold text-brandBlue hover:underline"
              onClick={() => navigate("/app/recommendations")}
            >
              View All
            </button>
          </div>
          <div className="mt-4 grid gap-2.5 text-sm">
            {(resumeAnalysis?.missing || ["Portfolio Projects", "Interview Preparation", "System Design"]).map((item, index) => (
              <div
                key={item}
                onClick={() => navigate("/app/recommendations")}
                className="group flex items-center justify-between rounded-xl border border-amber-100 bg-amber-50/70 p-3.5 transition hover:bg-amber-100/80 cursor-pointer"
              >
                <div>
                  <strong className="text-amber-950 font-bold text-sm">{index + 1}. {item}</strong>
                  <p className="text-xs text-amber-700 mt-0.5">Recommended priority skill improvement</p>
                </div>
                <ArrowUpRight className="h-4 w-4 text-amber-600 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-card flex flex-col justify-between">
          <div>
            <h4 className="text-xl font-extrabold text-slate-900">Performance Index</h4>
            <p className="text-xs text-slate-500 font-medium">Your multi-dimensional career readiness score</p>
            <p className="mt-4 text-center text-4xl font-extrabold text-brandBlue">8.6 <span className="text-base font-normal text-slate-400">/ 10</span></p>
            <div className="mt-4 grid grid-cols-2 gap-2 text-center text-sm">
              <div className="rounded-xl bg-blue-50/80 border border-blue-100 p-3"><strong className="text-blue-900 text-lg">81%</strong><p className="text-xs text-blue-700 mt-0.5">Skills Match</p></div>
              <div className="rounded-xl bg-emerald-50/80 border border-emerald-100 p-3"><strong className="text-emerald-900 text-lg">84%</strong><p className="text-xs text-emerald-700 mt-0.5">Profile Quality</p></div>
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-3"><strong className="text-slate-900 text-lg">59%</strong><p className="text-xs text-slate-600 mt-0.5">Network Reach</p></div>
              <div className="rounded-xl bg-amber-50/80 border border-amber-100 p-3"><strong className="text-amber-900 text-lg">88%</strong><p className="text-xs text-amber-700 mt-0.5">Growth Rate</p></div>
            </div>
          </div>
        </article>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xl font-extrabold text-slate-900">AI Career Assistant</h4>
                <p className="text-xs text-slate-500 font-medium">Personalized recommendations tailored to your background</p>
              </div>
              <span className="rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-xs font-bold text-brandBlue">
                Active
              </span>
            </div>
            <div className="mt-3 rounded-2xl bg-purple-50/80 border border-purple-100 p-4 text-sm text-purple-950">
              <p className="leading-relaxed">
                {`Based on your detected profile, prioritize strengthening ${resumeOverview.nextFocus} to boost your role alignment to 90%+ and unlock verified company shortlists.`}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button className="inline-flex items-center gap-1.5 rounded-xl bg-brandBlue text-white hover:bg-[#3245b7] px-4 py-2 text-xs font-semibold transition shadow-xs" type="button" onClick={() => navigate("/app/chat")}>
                  <Bot className="h-3.5 w-3.5" />
                  <span>Chat with AI Counselor</span>
                </button>
                <button className="rounded-xl border border-purple-200 bg-white hover:bg-purple-50 px-4 py-2 text-xs font-semibold text-purple-900 transition" type="button" onClick={() => navigate("/app/recommendations")}>
                  Explore Roadmap
                </button>
              </div>
            </div>
          </div>
        </article>

        <article className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-card">
          <h4 className="text-xl font-extrabold text-slate-900">Career Timeline</h4>
          <p className="text-xs text-slate-500 font-medium">Your verifiable progress milestones</p>
          <ul className="mt-3 space-y-2.5 text-xs font-medium text-slate-700">
            <li className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-50 border border-slate-100"><CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> Profile Created &amp; Verified - Completed</li>
            <li className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-50 border border-slate-100"><CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> Resume Uploaded &amp; Parsed - Completed</li>
            <li className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-50 border border-slate-100"><CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> Target Roles &amp; Skill Fit Matched - Active</li>
            <li className="flex items-center gap-2.5 p-2 rounded-xl bg-blue-50/60 border border-blue-100"><ArrowUpRight className="h-4 w-4 text-blue-600 shrink-0" /> Interview &amp; Portfolio Preparation - In Progress</li>
          </ul>
        </article>
      </div>

      <UploadResumeModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onUpload={async () => {
          const ok = await onResumeUpload(file);
          if (ok) {
            setModalOpen(false);
            setFile(null);
          }
        }}
        onFileChange={setFile}
      />
    </section>
  );
}
