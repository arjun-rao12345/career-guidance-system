import { useState } from "react";
import { Download, FileText, Plus, Share2, Sparkles, X, CheckCircle2, Award, ArrowUpRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ReportCard } from "../components/ReportCard";
import { ResumeRequiredState } from "../components/ResumeRequiredState";
import { useAppContext } from "../services/AppContext";

function Stat({ title, value, tone = "blue" }) {
  const tones = {
    blue: "bg-blue-50 text-blue-700 border-blue-100",
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-100",
    purple: "bg-purple-50 text-purple-700 border-purple-100",
    amber: "bg-amber-50 text-amber-700 border-amber-100"
  };

  return (
    <article className={`rounded-2xl border p-4 shadow-card bg-white ${tones[tone] || tones.blue}`}>
      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{title}</p>
      <p className="mt-2 text-3xl font-extrabold text-slate-900">{value}</p>
    </article>
  );
}

export function ReportsPage() {
  const navigate = useNavigate();
  const { reports, onGenerateReport, showToast, hasResume, currentUser, resumeAnalysis, resumeOverview, recommendations } = useAppContext();
  const [previewReport, setPreviewReport] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  if (!hasResume) {
    return (
      <ResumeRequiredState
        title="Upload your resume before generating reports"
        description="Career reports depend on your resume analysis, extracted skills, and personalized role matches."
        actionLabel="Add Resume In Profile"
        onAction={() => navigate("/app/profile")}
      />
    );
  }

  const handleGenerate = async () => {
    setIsGenerating(true);
    await onGenerateReport();
    setIsGenerating(false);
  };

  const handleDownload = (report) => {
    const content = `=====================================================
CAREER GUIDANCE SYSTEM - ASSESSMENT REPORT
Sahyadri College of Engineering & Management, Mangalore
VTU 5th Semester CSE Project
=====================================================

STUDENT PROFILE:
Name: ${currentUser?.name || "Student"}
Email: ${currentUser?.email || "student@vtu.edu.in"}
University: ${currentUser?.profile?.university || "Sahyadri College"}
Target Role: ${currentUser?.profile?.targetRole || "Software Developer"}
Report ID: ${report.id}
Date Generated: ${report.date}

RESUME ANALYSIS SCORE: ${resumeAnalysis?.score || 85}%
Market Readiness: ${resumeOverview.marketReadiness}%
Strongest Area: ${resumeOverview.strongestArea}
Next Recommended Focus: ${resumeOverview.nextFocus}

DETECTED SKILLS (${resumeAnalysis?.extractedSkills?.length || 0}):
${(resumeAnalysis?.extractedSkills || []).map((s) => `• ${s}`).join("\n")}

TOP ROLE RECOMMENDATIONS:
${recommendations.map((r, i) => `${i + 1}. ${r.role} (${r.company}) - Fit Score: ${r.match}% | Range: ${r.salary}`).join("\n")}

IDENTIFIED SKILL GAPS:
${(resumeAnalysis?.missing || ["System Design", "Cloud Computing"]).map((g) => `• ${g} (High Priority)`).join("\n")}

ACTION PLAN:
1. Strengthen projects covering ${resumeOverview.nextFocus}.
2. Complete targeted mock technical interviews.
3. Review placement guidelines with campus mentor.
=====================================================`;

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${report.title.toLowerCase().replace(/\s+/g, "_")}.txt`;
    a.click();
    showToast(`Downloaded ${report.title} successfully!`);
  };

  const handleShareAll = () => {
    navigator.clipboard?.writeText(window.location.href);
    showToast("Shareable reports link copied to clipboard!");
  };

  return (
    <section className="space-y-5">
      {/* Top Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-100 text-brandBlue">
                <FileText className="h-4 w-4" />
              </span>
              <h3 className="text-2xl font-extrabold text-slate-900">Career Reports</h3>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Download and share verified skill gap & placement readiness documents
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 transition"
              onClick={handleShareAll}
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Share All</span>
            </button>
            <button
              disabled={isGenerating}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brandBlue px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-[#3f52c7] transition disabled:opacity-50"
              onClick={handleGenerate}
            >
              <Plus className="h-4 w-4" />
              <span>{isGenerating ? "Generating..." : "Generate New Report"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <Stat title="Total Reports" value={reports.length} tone="blue" />
        <Stat title="Ready to Download" value={reports.length} tone="emerald" />
        <Stat title="Analyzed Skills" value={resumeAnalysis?.extractedSkills?.length || 0} tone="purple" />
        <Stat title="Readiness Score" value={`${resumeOverview.marketReadiness}%`} tone="amber" />
      </div>

      {/* Reports List */}
      <div className="space-y-4">
        {reports.map((report) => (
          <ReportCard
            key={report.id}
            report={report}
            onPreview={() => setPreviewReport(report)}
            onDownload={() => handleDownload(report)}
            onShare={() => {
              navigator.clipboard?.writeText(window.location.href);
              showToast(`Link for ${report.title} copied!`);
            }}
          />
        ))}
      </div>

      {/* Preview Modal */}
      {previewReport && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4 backdrop-blur-xs animate-fadeIn"
          onClick={(e) => e.target === e.currentTarget && setPreviewReport(null)}
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-brandBlue">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-xl font-extrabold text-slate-900">{previewReport.title}</h4>
                  <p className="text-xs text-slate-500">Official Placement Readiness Assessment</p>
                </div>
              </div>
              <button
                onClick={() => setPreviewReport(null)}
                className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 space-y-5 text-sm">
              <div className="grid gap-3 sm:grid-cols-3 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 p-4 border border-blue-100 text-xs">
                <div>
                  <p className="text-slate-500">Candidate Name</p>
                  <p className="mt-0.5 font-bold text-slate-900 text-sm">{currentUser?.name || "Student"}</p>
                </div>
                <div>
                  <p className="text-slate-500">College & Branch</p>
                  <p className="mt-0.5 font-bold text-slate-900 text-sm">{currentUser?.profile?.university || "Sahyadri College"}</p>
                </div>
                <div>
                  <p className="text-slate-500">Resume Score</p>
                  <p className="mt-0.5 font-extrabold text-emerald-700 text-sm">{resumeAnalysis?.score || 85}%</p>
                </div>
              </div>

              <div>
                <h5 className="font-bold text-slate-900 text-sm mb-2">Verified Skill Stack</h5>
                <div className="flex flex-wrap gap-1.5">
                  {(resumeAnalysis?.extractedSkills || []).map((s) => (
                    <span key={s} className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800">
                      ✓ {s}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h5 className="font-bold text-slate-900 text-sm mb-2">Top Role Recommendations</h5>
                <div className="space-y-2">
                  {recommendations.slice(0, 3).map((r) => (
                    <div key={r.id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
                      <div>
                        <p className="font-bold text-slate-800">{r.role} ({r.company})</p>
                        <p className="text-slate-500">Package: {r.salary}</p>
                      </div>
                      <span className="rounded-full bg-emerald-100 px-2.5 py-1 font-extrabold text-emerald-800">
                        {r.match}% Match
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h5 className="font-bold text-slate-900 text-sm mb-2">Recommended Next Focus Areas</h5>
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs space-y-1.5 text-amber-900">
                  <p className="font-semibold">Priority 1: Deepen hands-on projects for {resumeOverview.nextFocus}</p>
                  <p className="font-semibold">Priority 2: System design scalability patterns</p>
                  <p className="font-semibold">Priority 3: Mock DSA whiteboard sessions</p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
              <button
                type="button"
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                onClick={() => setPreviewReport(null)}
              >
                Close Preview
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-xl bg-brandBlue px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#3f52c7]"
                onClick={() => {
                  handleDownload(previewReport);
                  setPreviewReport(null);
                }}
              >
                <Download className="h-4 w-4" />
                <span>Download Report TXT</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

