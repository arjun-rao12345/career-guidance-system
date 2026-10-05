import { useMemo, useState } from "react";
import {
  Bookmark,
  BookmarkCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  ExternalLink,
  Filter,
  MapPin,
  Search,
  Share2,
  Sparkles
} from "lucide-react";
import clsx from "clsx";
import { useNavigate } from "react-router-dom";
import { ResumeRequiredState } from "../components/ResumeRequiredState";
import { useAppContext } from "../services/AppContext";

function getRoleSummary(role) {
  const r = role.toLowerCase();
  if (r.includes("data scientist") || r.includes("machine learning")) {
    return "Develop predictive machine learning models, statistical analyses, and scalable data pipelines.";
  }
  if (r.includes("frontend") || r.includes("react")) {
    return "Build responsive, high-performance user interfaces and component libraries with modern React frameworks.";
  }
  if (r.includes("backend")) {
    return "Design and implement robust REST APIs, microservice architecture, databases, and authentication systems.";
  }
  if (r.includes("devops")) {
    return "Manage CI/CD deployment pipelines, container orchestration with Kubernetes, and AWS cloud infra.";
  }
  if (r.includes("full stack")) {
    return "End-to-end full stack web architecture covering React client, Node/Express backend, and database layer.";
  }
  return "Engineering and development for modern enterprise systems, APIs, and client-facing platforms.";
}

export function JobsPage() {
  const navigate = useNavigate();
  const { jobs, onApplyJob, onSaveJob, showToast, hasResume } = useAppContext();
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");

  if (!hasResume) {
    return (
      <ResumeRequiredState
        title="Upload your resume to unlock matching jobs"
        description="The job portal stays empty until your resume is analyzed. After analysis, only suitable jobs with matching skills will appear here."
        actionLabel="Add Resume In Profile"
        onAction={() => navigate("/app/profile")}
      />
    );
  }

  const filtered = useMemo(() => {
    let list = jobs;
    if (tab === "recommended") list = list.filter((job) => job.recommended);
    if (tab === "saved") list = list.filter((job) => job.saved);
    if (tab === "applied") list = list.filter((job) => job.applied);

    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((job) =>
        `${job.role} ${job.company} ${job.location} ${job.skills.join(" ")}`.toLowerCase().includes(q)
      );
    }

    return list;
  }, [jobs, tab, query]);

  const applied = filtered.find((job) => job.applied);

  const counts = {
    all: jobs.length,
    recommended: jobs.filter((j) => j.recommended).length,
    saved: jobs.filter((j) => j.saved).length,
    applied: jobs.filter((j) => j.applied).length
  };

  return (
    <section className="space-y-5">
      {/* Top Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-100 text-brandBlue">
                <Briefcase className="h-4 w-4" />
              </span>
              <h3 className="text-2xl font-extrabold text-slate-900">Job Integration</h3>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Verified corporate openings tailored to your analyzed skill profile
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
            <button
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700 shadow-2xs hover:bg-slate-50 font-semibold transition"
              onClick={() => showToast("Filters updated")}
            >
              <Filter className="h-3.5 w-3.5" />
              <span>Filter</span>
            </button>
            <button
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-slate-700 shadow-2xs hover:bg-slate-50 font-semibold transition"
              onClick={() => showToast("Job notifications are active for new listings")}
            >
              Alerts
            </button>
          </div>
        </div>
      </div>

      {/* Search & Tabs Card */}
      <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
        <div className="grid gap-3 md:grid-cols-[1fr_auto]">
          <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 focus-within:border-brandBlue focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100">
            <Search className="h-4 w-4 text-slate-400 shrink-0" />
            <input
              className="ml-2.5 h-11 w-full border-0 bg-transparent text-sm outline-none placeholder:text-slate-400"
              placeholder="Search by role, company, city, or skill (e.g. React, Python, Amazon)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          {query && (
            <button
              className="h-11 rounded-xl bg-slate-100 border border-slate-200 px-4 text-xs font-bold text-slate-700 hover:bg-slate-200 transition"
              onClick={() => setQuery("")}
            >
              Clear Search
            </button>
          )}
        </div>

        {/* Tab Buttons */}
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            ["all", "All Jobs", counts.all],
            ["recommended", "Recommended", counts.recommended],
            ["saved", "Saved", counts.saved],
            ["applied", "Applied", counts.applied]
          ].map(([key, label, countVal]) => (
            <button
              key={key}
              className={clsx(
                "flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs sm:text-sm font-bold transition",
                tab === key
                  ? "border-brandBlue bg-brandBlue text-white shadow-xs"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
              onClick={() => setTab(key)}
            >
              <span>{label}</span>
              <span
                className={clsx(
                  "rounded-full px-2 py-0.5 text-[11px] font-extrabold",
                  tab === key ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                )}
              >
                {countVal}
              </span>
            </button>
          ))}
        </div>
      </article>

      {/* Jobs Listings */}
      <div key={`${tab}-${query}`} className="tab-transition space-y-4">
        {filtered.length === 0 && (
          <article className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 shadow-card">
            <Briefcase className="h-8 w-8 text-slate-400 mx-auto mb-2" />
            <p className="font-bold text-slate-800">No jobs found in "{tab}" matching your criteria.</p>
            <p className="mt-1 text-xs text-slate-500">Try changing your search keywords or explore another tab.</p>
          </article>
        )}

        {filtered.map((job) => (
          <article
            key={job.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition hover:border-blue-200 hover:shadow-lg"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h4 className="text-xl font-extrabold text-slate-900">{job.role}</h4>
                  <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800">
                    <Sparkles className="h-3 w-3 mr-1" />
                    {job.match}% Match
                  </span>
                  {job.applied && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-bold text-brandBlue">
                      <CheckCircle2 className="h-3 w-3" /> Applied
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-600">
                  <span className="flex items-center gap-1">
                    <Building2 className="h-3.5 w-3.5 text-slate-400" />
                    {job.company}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {job.location}
                  </span>
                  <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-bold text-emerald-700 border border-emerald-100">
                    {job.salary}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{getRoleSummary(job.role)}</p>

                {/* Match explanation */}
                {job.matchExplanation && (
                  <div className="rounded-lg bg-blue-50/60 border border-blue-100 p-2.5 text-xs text-slate-700">
                    <span className="font-bold text-brandBlue mr-1">Match Reason:</span>
                    <span>{job.matchExplanation}</span>
                  </div>
                )}

                {/* Matched & Missing Skills */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold text-slate-500 mr-1">Required Skills:</span>
                    {job.skills.map((skill) => {
                      const isMatched = (job.matchedSkills || []).some(
                        (ms) => ms.toLowerCase() === skill.toLowerCase()
                      );
                      return (
                        <span
                          key={skill}
                          className={clsx(
                            "rounded-full px-2.5 py-0.5 text-xs font-semibold border",
                            isMatched
                              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                              : "bg-slate-50 border-slate-200 text-slate-600"
                          )}
                        >
                          {isMatched ? `✓ ${skill}` : skill}
                        </span>
                      );
                    })}
                  </div>
                  {job.missingSkills && job.missingSkills.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1 text-[11px]">
                      <span className="font-bold text-rose-600 mr-1">Skill Gaps:</span>
                      {job.missingSkills.slice(0, 3).map((ms) => (
                        <span key={ms} className="rounded bg-rose-50 border border-rose-200 px-1.5 py-0.5 text-rose-700 font-medium">
                          ✗ {ms}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 sm:flex-col sm:items-end shrink-0">
                <button
                  className={clsx(
                    "flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition",
                    job.saved
                      ? "border-amber-200 bg-amber-50 text-amber-700"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  )}
                  onClick={() => onSaveJob(job.id)}
                  title={job.saved ? "Remove from saved" : "Save this job"}
                >
                  {job.saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                  <span>{job.saved ? "Saved" : "Save"}</span>
                </button>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-slate-400 font-medium">Verified VTU Corporate Listing · Actively Hiring</div>
              <div className="flex items-center gap-2">
                <button
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
                  onClick={() => {
                    navigator.clipboard?.writeText(job.applyUrl || window.location.href);
                    showToast(`Link for ${job.role} copied!`);
                  }}
                  title="Share job link"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Share</span>
                </button>
                <button
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brandBlue px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-[#3f52c7] transition"
                  onClick={() => onApplyJob(job.id, { applyUrl: job.applyUrl, role: job.role })}
                >
                  <span>{job.applied ? "Applied · View Again" : "Apply Now"}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </article>
        ))}

        {tab === "applied" && applied && (
          <article className="rounded-2xl border border-blue-200 bg-white p-5 shadow-card">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
              </span>
              <div>
                <h4 className="text-lg font-extrabold text-slate-900">Application Feedback & Tracking</h4>
                <p className="text-xs text-slate-500">Record notes for your interview rounds</p>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 rounded-xl bg-slate-50 p-3.5 text-xs">
              <p>
                <span className="text-slate-500">Company:</span> <strong>{applied.company}</strong>
              </p>
              <p>
                <span className="text-slate-500">Role:</span> <strong>{applied.role}</strong>
              </p>
              <p>
                <span className="text-slate-500">Location:</span> <strong>{applied.location}</strong>
              </p>
              <p>
                <span className="text-slate-500">Package:</span> <strong>{applied.salary}</strong>
              </p>
            </div>

            <form
              className="mt-4 space-y-3 text-xs"
              onSubmit={(event) => {
                event.preventDefault();
                showToast("Application details updated!");
              }}
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Expected / Negotiated CTC</label>
                  <input
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-brandBlue"
                    placeholder="e.g. ₹12 LPA"
                    defaultValue={applied.salary}
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Current Stage</label>
                  <select className="h-10 w-full rounded-xl border border-slate-200 px-2.5 outline-none focus:border-brandBlue">
                    <option>Applied - Under Review</option>
                    <option>Technical Assessment Completed</option>
                    <option>Interview Scheduled</option>
                    <option>Offer Letter Received</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Technical Preparation Notes</label>
                <textarea
                  className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-brandBlue"
                  rows="3"
                  placeholder="Key concepts to brush up on, interviewer contact info, round feedback..."
                ></textarea>
              </div>
              <button className="rounded-xl bg-brandBlue px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#3f52c7]">
                Save Progress Notes
              </button>
            </form>
          </article>
        )}
      </div>
    </section>
  );
}

