import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Download,
  ExternalLink,
  Layers,
  Lightbulb,
  Percent,
  Search,
  Share2,
  Sparkles,
  Target,
  TrendingUp,
  XCircle,
  AlertCircle
} from "lucide-react";
import clsx from "clsx";
import { ResumeRequiredState } from "../components/ResumeRequiredState";
import { useAppContext } from "../services/AppContext";
import { JOB_PROFILES_CATALOG, evaluateTargetRole } from "../services/resumeAnalyzer";

function ScoreProgressBar({ label, value, colorClass = "bg-brandBlue", icon: Icon }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5 font-bold text-slate-700">
          {Icon && <Icon className="h-3.5 w-3.5 text-slate-400" />}
          {label}
        </span>
        <span className="font-extrabold text-slate-900">{value}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={clsx("h-2 rounded-full transition-all duration-700", colorClass)}
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
    </div>
  );
}

export function RecommendationsPage() {
  const navigate = useNavigate();
  const { recommendations, jobs, onApplyJob, showToast, hasResume, resumeAnalysis } = useAppContext();
  const [count, setCount] = useState(4);
  const [selectedRoleId, setSelectedRoleId] = useState(JOB_PROFILES_CATALOG[0]?.id || "ml-engineer");
  const [appliedNotes, setAppliedNotes] = useState({ pkg: "", notes: "", status: "Applied" });

  const visible = useMemo(() => recommendations.slice(0, count), [recommendations, count]);
  const appliedJob = jobs.find((job) => job.applied);

  // Dynamic evaluation for the selected target role
  const targetEvaluation = useMemo(() => {
    if (!resumeAnalysis) return null;
    return evaluateTargetRole(selectedRoleId, resumeAnalysis);
  }, [selectedRoleId, resumeAnalysis]);

  // Overall missing skills across top 3 recommendations for the Gap Analysis panel
  const aggregatedGaps = useMemo(() => {
    if (!resumeAnalysis || !recommendations.length) return [];
    const gapMap = new Map();

    recommendations.slice(0, 4).forEach((rec) => {
      (rec.missingSkills || []).forEach((skill) => {
        const count = (gapMap.get(skill) || 0) + 1;
        gapMap.set(skill, count);
      });
    });

    return Array.from(gapMap.entries())
      .map(([skill, freq]) => ({
        skill,
        priority: freq >= 2 ? "High" : "Medium",
        readiness: Math.max(20, Math.round(90 - freq * 25))
      }))
      .slice(0, 5);
  }, [resumeAnalysis, recommendations]);

  if (!hasResume) {
    return (
      <ResumeRequiredState
        title="Upload your resume to receive career recommendations"
        description="Recommendations are generated dynamically after the analyzer extracts your verified skills, projects, and experiences."
        actionLabel="Add Resume In Profile"
        onAction={() => navigate("/app/profile")}
      />
    );
  }

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    showToast("Career recommendations link copied to clipboard!");
  };

  const handleExport = () => {
    const text = `Career Recommendations & Job-Matching Report
Candidate: ${resumeAnalysis?.contact?.name || "Student"} (${resumeAnalysis?.filename || "Resume"})
Resume Quality Score: ${resumeAnalysis?.score || 80}/100
Degree: ${resumeAnalysis?.education?.degree || "Engineering"} - ${resumeAnalysis?.education?.branch || "CSE"}

TOP RANKED CAREER PATHS:
${recommendations
  .map(
    (r, i) =>
      `${i + 1}. ${r.role} — ${r.match}% Match
   Company: ${r.company} | Salary: ${r.salary}
   Matched Skills: ${(r.matchedSkills || []).join(", ") || "Foundational"}
   Missing Skills: ${(r.missingSkills || []).join(", ") || "None"}
   Rationale: ${r.explanation || ""}`
  )
  .join("\n\n")}

TARGET ROLE DEEP DIVE: ${targetEvaluation?.role || "Machine Learning Engineer"}
Match Score: ${targetEvaluation?.match || 0}%
- Required Skills Match: ${targetEvaluation?.breakdown?.requiredSkillsMatch || 0}%
- Preferred Skills Match: ${targetEvaluation?.breakdown?.preferredSkillsMatch || 0}%
- Project Relevance: ${targetEvaluation?.breakdown?.projectMatch || 0}%
- Experience Alignment: ${targetEvaluation?.breakdown?.experienceMatch || 0}%
- Education Match: ${targetEvaluation?.breakdown?.educationMatch || 0}%
`;

    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `career_recommendations_${(resumeAnalysis?.contact?.name || "profile").replace(/\s+/g, "_").toLowerCase()}.txt`;
    a.click();
    showToast("Career recommendations exported as structured text report!");
  };

  const handleAppliedFormSubmit = (e) => {
    e.preventDefault();
    showToast(`Application details for ${appliedJob?.role || "job"} saved successfully!`);
  };

  return (
    <section className="space-y-6">
      {/* Top Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-100 text-brandBlue">
                <Sparkles className="h-4 w-4" />
              </span>
              <h3 className="text-2xl font-extrabold text-slate-900">Career Guidance & Job-Matching Engine</h3>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Personalized algorithms evaluated against{" "}
              <span className="font-semibold text-slate-700">{resumeAnalysis?.filename || "your uploaded resume"}</span>{" "}
              ({resumeAnalysis?.extractedSkills?.length || 0} extracted skills detected)
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 transition"
              onClick={handleShare}
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Share</span>
            </button>
            <button
              className="inline-flex items-center gap-1.5 rounded-xl bg-brandBlue px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs hover:bg-[#3f52c7] transition"
              onClick={handleExport}
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Report</span>
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 1: TARGET ROLE DEEP-DIVE ANALYZER */}
      <article className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-white via-[#fbfdff] to-[#f4f8ff] p-6 shadow-card">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between pb-4 border-b border-blue-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-blue-600 text-white">
                <Target className="h-4 w-4" />
              </span>
              <h4 className="text-xl font-extrabold text-slate-900">Target Role Deep-Dive Analyzer</h4>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Select any industry role to inspect exact requirement matches, missing prerequisites, and actionable suggestions.
            </p>
          </div>

          {/* Role Selector Dropdown */}
          <div className="flex items-center gap-2">
            <label htmlFor="target-role-select" className="text-xs font-bold text-slate-600 shrink-0">
              Target Role:
            </label>
            <select
              id="target-role-select"
              value={selectedRoleId}
              onChange={(e) => setSelectedRoleId(e.target.value)}
              className="h-10 rounded-xl border border-blue-300 bg-white px-3.5 text-xs sm:text-sm font-bold text-slate-800 shadow-2xs outline-none focus:border-brandBlue focus:ring-2 focus:ring-blue-100"
            >
              {JOB_PROFILES_CATALOG.map((profile) => (
                <option key={profile.id} value={profile.id}>
                  {profile.role} ({profile.category})
                </option>
              ))}
            </select>
          </div>
        </div>

        {targetEvaluation && (
          <div className="mt-5 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
            {/* Left Column: Match Score & Sub-score breakdown */}
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl bg-white border border-slate-200/80 p-4 shadow-2xs">
                <div>
                  <h5 className="text-lg font-extrabold text-slate-900">{targetEvaluation.role}</h5>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Category: <span className="font-semibold text-slate-700">{targetEvaluation.category}</span> · Benchmarked Package:{" "}
                    <span className="font-extrabold text-emerald-700">{targetEvaluation.salary}</span>
                  </p>
                </div>
                <div className="flex items-center gap-3 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl px-4 py-2.5">
                  <div className="text-right">
                    <p className="text-2xl font-black text-emerald-700">{targetEvaluation.match}%</p>
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">Target Match</p>
                  </div>
                </div>
              </div>

              {/* Sub-Score Progress Bars */}
              <div className="rounded-xl bg-white border border-slate-200/80 p-4 shadow-2xs space-y-3.5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Weighted Match Breakdown
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <ScoreProgressBar
                    label="Required Skills (35%)"
                    value={targetEvaluation.breakdown?.requiredSkillsMatch || 0}
                    colorClass={
                      (targetEvaluation.breakdown?.requiredSkillsMatch || 0) >= 70
                        ? "bg-emerald-500"
                        : (targetEvaluation.breakdown?.requiredSkillsMatch || 0) >= 40
                        ? "bg-brandBlue"
                        : "bg-rose-500"
                    }
                    icon={CheckCircle2}
                  />
                  <ScoreProgressBar
                    label="Preferred Skills (15%)"
                    value={targetEvaluation.breakdown?.preferredSkillsMatch || 0}
                    colorClass="bg-indigo-500"
                    icon={Sparkles}
                  />
                  <ScoreProgressBar
                    label="Project Relevance (15%)"
                    value={targetEvaluation.breakdown?.projectMatch || 0}
                    colorClass="bg-blue-500"
                    icon={Layers}
                  />
                  <ScoreProgressBar
                    label="Experience Alignment (15%)"
                    value={targetEvaluation.breakdown?.experienceMatch || 0}
                    colorClass="bg-amber-500"
                    icon={Briefcase}
                  />
                  <ScoreProgressBar
                    label="Education Alignment (10%)"
                    value={targetEvaluation.breakdown?.educationMatch || 0}
                    colorClass="bg-teal-500"
                    icon={BookOpen}
                  />
                  <ScoreProgressBar
                    label="Certifications & Domain (10%)"
                    value={resumeAnalysis?.certifications?.length ? 85 : 50}
                    colorClass="bg-purple-500"
                    icon={Award}
                  />
                </div>
              </div>

              {/* Dynamic Match Explanation */}
              <div className="rounded-xl bg-blue-50/70 border border-blue-200 p-4 text-xs text-slate-700 leading-relaxed">
                <div className="flex items-center gap-1.5 font-bold text-brandBlue mb-1.5">
                  <Sparkles className="h-4 w-4" />
                  <span>Dynamic Match Analysis</span>
                </div>
                <p>{targetEvaluation.explanation}</p>
              </div>
            </div>

            {/* Right Column: Matched, Partially Matched, and Missing Skill Chips */}
            <div className="space-y-4">
              <div className="rounded-xl bg-white border border-slate-200/80 p-4 shadow-2xs space-y-4">
                {/* Matched Skills */}
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2">
                    <span className="flex items-center gap-1.5 text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" />
                      Matched Skills ({targetEvaluation.matchedSkills?.length || 0})
                    </span>
                    <span className="text-[11px] text-slate-400">Verified from resume</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(targetEvaluation.matchedSkills || []).length > 0 ? (
                      targetEvaluation.matchedSkills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-bold text-emerald-800"
                        >
                          <span>✓</span>
                          <span>{skill}</span>
                        </span>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 italic">No exact skill matches found yet.</p>
                    )}
                  </div>
                </div>

                {/* Partially Matched / Related Skills */}
                {(targetEvaluation.partiallyMatchedSkills || []).length > 0 && (
                  <div className="pt-2 border-t border-slate-100">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2">
                      <span className="flex items-center gap-1.5 text-blue-700">
                        <Sparkles className="h-4 w-4" />
                        Partially Matched / Related ({targetEvaluation.partiallyMatchedSkills.length})
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {targetEvaluation.partiallyMatchedSkills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-1 rounded-lg bg-blue-50 border border-blue-200 px-2.5 py-1 text-xs font-bold text-blue-800"
                        >
                          <span>◐</span>
                          <span>{skill} (via related stack)</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Missing Skills */}
                <div className="pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2">
                    <span className="flex items-center gap-1.5 text-rose-700">
                      <XCircle className="h-4 w-4" />
                      Missing Skills to Acquire ({targetEvaluation.missingSkills?.length || 0})
                    </span>
                    <span className="text-[11px] text-slate-400">Key Gaps</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(targetEvaluation.missingSkills || []).length > 0 ? (
                      targetEvaluation.missingSkills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-50 border border-rose-200 px-2.5 py-1 text-xs font-bold text-rose-800"
                        >
                          <span>✗</span>
                          <span>{skill}</span>
                        </span>
                      ))
                    ) : (
                      <p className="text-xs text-emerald-600 font-semibold">
                        All primary requirements are covered!
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Actionable Resume Improvement Suggestions */}
              <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-4 text-xs text-slate-700 space-y-2">
                <div className="flex items-center gap-1.5 font-bold text-amber-800">
                  <Lightbulb className="h-4 w-4" />
                  <span>Actionable Suggestions for this Role</span>
                </div>
                <ul className="space-y-1.5 text-xs">
                  {(targetEvaluation.improvementTips || []).map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-1.5 text-slate-700">
                      <span className="text-amber-600 font-bold">•</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                  {resumeAnalysis?.achievements?.metricsCount === 0 && (
                    <li className="flex items-start gap-1.5 text-slate-700">
                      <span className="text-amber-600 font-bold">•</span>
                      <span>
                        Include quantifiable metrics in your project descriptions (e.g., dataset size, accuracy %, latency reduction).
                      </span>
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        )}
      </article>

      {/* SECTION 2: RANKED CAREER PATHS & LIVE JOB OPENINGS */}
      <div className="tab-transition grid gap-6 xl:grid-cols-[2fr_1fr]">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h4 className="text-xl font-extrabold text-slate-900">Ranked Career Recommendations</h4>
              <p className="text-xs text-slate-500">
                Sorted by weighted mathematical compatibility with your parsed resume
              </p>
            </div>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-brandBlue">
              {recommendations.length} Roles Evaluated
            </span>
          </div>

          <div className="grid gap-4">
            {visible.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
                No strong career matches were found. Upload an expanded resume to recalculate.
              </div>
            )}
            {visible.map((rec, index) => {
              const matchedList = rec.matchedSkills || [];
              const missingList = rec.missingSkills || [];

              return (
                <article
                  key={rec.id || index}
                  className="rounded-2xl border border-slate-200/90 bg-gradient-to-br from-white to-[#f9fbff] p-5 shadow-2xs transition hover:border-blue-300 hover:shadow-card"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-black text-brandBlue">
                          {index + 1}
                        </span>
                        <h5 className="text-xl font-extrabold text-slate-900">{rec.role}</h5>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                          {rec.company}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{rec.explanation}</p>
                    </div>
                    <div className="text-right shrink-0 bg-white border border-slate-100 rounded-xl px-3.5 py-2 shadow-2xs">
                      <p className="text-2xl font-black text-emerald-600">{rec.match}%</p>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Calculated Fit</p>
                    </div>
                  </div>

                  {/* Skills Grid */}
                  <div className="mt-3.5 grid gap-2 sm:grid-cols-2 pt-3 border-t border-slate-100 text-xs">
                    <div>
                      <span className="font-bold text-emerald-700">Matched Skills:</span>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {matchedList.length > 0 ? (
                          matchedList.slice(0, 5).map((s) => (
                            <span
                              key={s}
                              className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 font-semibold text-emerald-800 text-[11px]"
                            >
                              ✓ {s}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-400 italic">Core basics only</span>
                        )}
                      </div>
                    </div>

                    <div>
                      <span className="font-bold text-rose-700">Missing Gaps:</span>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {missingList.length > 0 ? (
                          missingList.slice(0, 4).map((s) => (
                            <span
                              key={s}
                              className="rounded-md bg-rose-50 border border-rose-200 px-2 py-0.5 font-semibold text-rose-800 text-[11px]"
                            >
                              ✗ {s}
                            </span>
                          ))
                        ) : (
                          <span className="text-emerald-600 font-medium">None critical</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Compensation & Actions */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
                    <div>
                      <span className="text-slate-500">Benchmark Salary:</span>{" "}
                      <strong className="text-emerald-700 font-extrabold text-sm">{rec.salary}</strong>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                        onClick={() => {
                          const profileMatch = JOB_PROFILES_CATALOG.find(
                            (p) => p.role.toLowerCase() === rec.role.toLowerCase() || p.id === rec.id
                          );
                          if (profileMatch) setSelectedRoleId(profileMatch.id);
                          window.scrollTo({ top: 120, behavior: "smooth" });
                        }}
                      >
                        <Target className="h-3.5 w-3.5 text-blue-600" />
                        <span>Deep Dive</span>
                      </button>
                      <button
                        className="inline-flex items-center gap-1.5 rounded-xl bg-brandBlue px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#3f52c7] transition"
                        onClick={() => onApplyJob(rec.id, { applyUrl: rec.applyUrl, role: rec.role })}
                      >
                        <span>Apply on LinkedIn</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {count < recommendations.length && (
            <div className="mt-4 text-center">
              <button
                className="rounded-xl bg-slate-100 border border-slate-200 px-6 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-200 transition"
                onClick={() => setCount((c) => Math.min(c + 3, recommendations.length))}
              >
                Load More Career Paths ({recommendations.length - count} remaining)
              </button>
            </div>
          )}
        </article>

        {/* Right Column: Skill Gaps & Application Tracker */}
        <div className="space-y-5">
          {/* Dynamic Skill Gap Analysis */}
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
            <div className="flex items-center gap-2 mb-4">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-amber-100 text-amber-700">
                <TrendingUp className="h-4 w-4" />
              </span>
              <div>
                <h4 className="text-lg font-extrabold text-slate-900">Skill Gap Analysis</h4>
                <p className="text-xs text-slate-500">Calculated across top recommended pathways</p>
              </div>
            </div>

            <div className="space-y-3.5">
              {aggregatedGaps.length > 0 ? (
                aggregatedGaps.map((gap) => (
                  <div key={gap.skill} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800">{gap.skill}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          gap.priority === "High" ? "bg-amber-100 text-amber-800" : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {gap.priority} Priority
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-2 rounded-full transition-all duration-500 ${
                          gap.readiness > 60 ? "bg-emerald-500" : gap.readiness > 40 ? "bg-brandBlue" : "bg-amber-500"
                        }`}
                        style={{ width: `${gap.readiness}%` }}
                      ></div>
                    </div>
                    <p className="text-[11px] text-slate-400 font-medium">{gap.readiness}% readiness</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500">All key skills matched across recommended career profiles!</p>
              )}
            </div>
          </article>

          {/* Active Job Application Tracker */}
          {appliedJob ? (
            <article className="rounded-2xl border border-blue-200 bg-white p-5 shadow-card">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
                <div>
                  <h4 className="text-base font-extrabold text-slate-900">Application Tracker</h4>
                  <p className="text-xs text-slate-500">Active role: {appliedJob.role}</p>
                </div>
              </div>

              <form className="mt-4 space-y-2.5 text-xs" onSubmit={handleAppliedFormSubmit}>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Target Package</label>
                  <input
                    className="h-9 w-full rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-brandBlue"
                    placeholder="e.g., ₹14 LPA"
                    defaultValue={appliedJob.salary}
                    onChange={(e) => setAppliedNotes((p) => ({ ...p, pkg: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Resume Attached</label>
                  <input
                    className="h-9 w-full rounded-lg border border-slate-200 px-3 text-xs outline-none bg-slate-50 font-medium text-slate-600"
                    readOnly
                    defaultValue={resumeAnalysis?.filename || "resume.pdf"}
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Interview Status</label>
                  <select
                    className="h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs outline-none focus:border-brandBlue"
                    onChange={(e) => setAppliedNotes((p) => ({ ...p, status: e.target.value }))}
                  >
                    <option>Applied - Under Review</option>
                    <option>Shortlisted for Online Assessment</option>
                    <option>Technical Round 1 Scheduled</option>
                    <option>Offer Letter Received</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Preparation Notes</label>
                  <textarea
                    className="w-full rounded-lg border border-slate-200 p-2.5 text-xs outline-none focus:border-brandBlue"
                    rows="2"
                    placeholder="E.g., Review SQL joins and ML metrics before round 1"
                    onChange={(e) => setAppliedNotes((p) => ({ ...p, notes: e.target.value }))}
                  ></textarea>
                </div>
                <div className="flex gap-2 pt-1">
                  <button type="submit" className="flex-1 rounded-lg bg-brandBlue py-2 font-bold text-white shadow-2xs">
                    Save Details
                  </button>
                  <button
                    type="button"
                    className="rounded-lg border border-slate-200 px-3 py-2 font-semibold text-slate-700 hover:bg-slate-50"
                    onClick={() => navigate("/app/jobs")}
                  >
                    All Jobs
                  </button>
                </div>
              </form>
            </article>
          ) : (
            <article className="rounded-2xl border border-dashed border-slate-300 bg-[#f9fbff] p-5 text-center text-xs text-slate-500 shadow-2xs">
              <Briefcase className="h-6 w-6 text-slate-400 mx-auto mb-2" />
              <p className="font-bold text-slate-700">No active applications tracked yet</p>
              <p className="mt-1">Click "Apply on LinkedIn" on any role above to unlock the company application tracker.</p>
            </article>
          )}
        </div>
      </div>

      {/* SECTION 3: MATCHING CORPORATE JOB OPENINGS */}
      <article className="tab-transition rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h4 className="text-xl font-extrabold text-slate-900">Live Job Openings & Match Scores</h4>
            <p className="text-xs text-slate-500">Verified corporate listings matching your profile</p>
          </div>
          <button
            onClick={() => navigate("/app/jobs")}
            className="inline-flex items-center gap-1 text-xs font-bold text-brandBlue hover:underline"
          >
            <span>View Full Jobs Portal</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-2">Role Title</th>
                <th className="py-3 px-2">Hiring Company</th>
                <th className="py-3 px-2">Calculated Fit</th>
                <th className="py-3 px-2">Package</th>
                <th className="py-3 px-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {jobs.slice(0, 6).map((job) => (
                <tr key={job.id} className="hover:bg-slate-50/80 transition">
                  <td className="py-3 px-2 font-bold text-slate-900">{job.role}</td>
                  <td className="py-3 px-2 text-slate-600 font-medium">{job.company}</td>
                  <td className="py-3 px-2">
                    <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800">
                      {job.match}%
                    </span>
                  </td>
                  <td className="py-3 px-2 font-semibold text-slate-700">{job.salary}</td>
                  <td className="py-3 px-2 text-right">
                    <button
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-brandBlue shadow-2xs hover:border-brandBlue hover:bg-blue-50 transition"
                      onClick={() => onApplyJob(job.id, { applyUrl: job.applyUrl, role: job.role })}
                    >
                      <span>Apply</span>
                      <ExternalLink className="h-3 w-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
}
