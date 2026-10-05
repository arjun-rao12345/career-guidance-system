import { useEffect, useMemo, useState } from "react";
import {
  Briefcase,
  CheckCircle2,
  FileCheck,
  FileText,
  GraduationCap,
  Link as LinkIcon,
  Mail,
  MapPin,
  Phone,
  Save,
  Sparkles,
  Upload,
  UserRound
} from "lucide-react";
import { UploadResumeModal } from "../components/UploadResumeModal";
import { useAppContext } from "../services/AppContext";

function SummaryCard({ icon: Icon, label, value, tone = "blue" }) {
  const tones = {
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
    purple: "bg-purple-50 text-purple-600 border-purple-100",
    amber: "bg-amber-50 text-amber-600 border-amber-100"
  };

  return (
    <article className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-card transition hover:border-blue-200">
      <div className="flex items-center gap-3">
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${tones[tone] || tones.blue}`}>
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{label}</p>
          <p className="truncate text-sm font-bold text-slate-900 mt-0.5">{value}</p>
        </div>
      </div>
    </article>
  );
}

export function ProfilePage() {
  const { currentUser, updateProfile, onResumeUpload, onLoadSampleResume, hasResume, resumeAnalysis } = useAppContext();
  const [modalOpen, setModalOpen] = useState(false);
  const [resumeFile, setResumeFile] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    university: "",
    degree: "",
    graduationYear: "",
    targetRole: "",
    experienceLevel: "",
    bio: "",
    skills: "",
    linkedin: "",
    github: ""
  });

  useEffect(() => {
    if (!currentUser) return;

    setForm({
      name: currentUser.name || "",
      email: currentUser.email || "",
      phone: currentUser.profile?.phone || "",
      location: currentUser.profile?.location || "",
      university: currentUser.profile?.university || "",
      degree: currentUser.profile?.degree || "",
      graduationYear: currentUser.profile?.graduationYear || "",
      targetRole: currentUser.profile?.targetRole || "",
      experienceLevel: currentUser.profile?.experienceLevel || "",
      bio: currentUser.profile?.bio || "",
      skills: (currentUser.profile?.skills || []).join(", "),
      linkedin: currentUser.profile?.linkedin || "",
      github: currentUser.profile?.github || ""
    });
  }, [currentUser]);

  const completion = useMemo(() => {
    const fields = [
      form.name,
      form.email,
      form.phone,
      form.location,
      form.university,
      form.degree,
      form.graduationYear,
      form.targetRole,
      form.experienceLevel,
      form.bio,
      form.skills,
      form.linkedin,
      form.github
    ];

    const filled = fields.filter((value) => value.trim()).length;
    return Math.round((filled / fields.length) * 100);
  }, [form]);

  const onChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const onSubmit = (event) => {
    event.preventDefault();
    setIsSaving(true);
    updateProfile({
      name: form.name,
      email: form.email,
      phone: form.phone,
      location: form.location,
      university: form.university,
      degree: form.degree,
      graduationYear: form.graduationYear,
      targetRole: form.targetRole,
      experienceLevel: form.experienceLevel,
      bio: form.bio,
      linkedin: form.linkedin,
      github: form.github,
      skills: form.skills.split(",").map((skill) => skill.trim()).filter(Boolean)
    });
    setTimeout(() => setIsSaving(false), 300);
  };

  return (
    <section className="space-y-5 smooth-enter">
      {/* Top Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-100 text-brandBlue">
                <UserRound className="h-4 w-4" />
              </span>
              <h3 className="text-2xl font-extrabold text-slate-900">Student Profile</h3>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Manage your academic records, placement goals, and verified skills
            </p>
          </div>

          <div className="rounded-2xl bg-emerald-50 border border-emerald-200/80 p-3.5 sm:min-w-[240px]">
            <div className="flex items-center justify-between text-xs font-bold text-emerald-800">
              <span>Profile Completion</span>
              <span>{completion}%</span>
            </div>
            <div className="mt-2 h-2.5 rounded-full bg-emerald-200/60 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-500"
                style={{ width: `${completion}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard icon={UserRound} label="Full Name" value={form.name || "Student"} tone="blue" />
        <SummaryCard icon={Mail} label="Contact Email" value={form.email || "student@vtu.edu.in"} tone="purple" />
        <SummaryCard icon={Briefcase} label="Target Role" value={form.targetRole || "Frontend Developer"} tone="emerald" />
        <SummaryCard icon={GraduationCap} label="Graduation Year" value={form.graduationYear || "2027"} tone="amber" />
      </div>

      <form className="grid gap-5 xl:grid-cols-[1.4fr_1fr]" onSubmit={onSubmit}>
        {/* Left Column: Academic & Preferences */}
        <div className="space-y-5">
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
            <h4 className="text-lg font-extrabold text-slate-900 pb-3 border-b border-slate-100">
              Personal & Academic Information
            </h4>
            <div className="mt-4 grid gap-3.5 sm:grid-cols-2 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-brandBlue focus:ring-2 focus:ring-blue-100"
                  value={form.name}
                  onChange={(e) => onChange("name", e.target.value)}
                  placeholder="Full Name"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Email Address</label>
                <input
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-brandBlue focus:ring-2 focus:ring-blue-100"
                  type="email"
                  value={form.email}
                  onChange={(e) => onChange("email", e.target.value)}
                  placeholder="Email"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Phone Number</label>
                <input
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-brandBlue focus:ring-2 focus:ring-blue-100"
                  value={form.phone}
                  onChange={(e) => onChange("phone", e.target.value)}
                  placeholder="+91 98765 43210"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Location / City</label>
                <input
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-brandBlue focus:ring-2 focus:ring-blue-100"
                  value={form.location}
                  onChange={(e) => onChange("location", e.target.value)}
                  placeholder="Mangalore, Karnataka"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">College / University</label>
                <input
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-brandBlue focus:ring-2 focus:ring-blue-100"
                  value={form.university}
                  onChange={(e) => onChange("university", e.target.value)}
                  placeholder="Sahyadri College of Engineering & Management"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Degree & Major</label>
                <input
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-brandBlue focus:ring-2 focus:ring-blue-100"
                  value={form.degree}
                  onChange={(e) => onChange("degree", e.target.value)}
                  placeholder="B.E. Computer Science & Engineering"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Graduation Year</label>
                <input
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-brandBlue focus:ring-2 focus:ring-blue-100"
                  value={form.graduationYear}
                  onChange={(e) => onChange("graduationYear", e.target.value)}
                  placeholder="2027"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Experience Level</label>
                <input
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-brandBlue focus:ring-2 focus:ring-blue-100"
                  value={form.experienceLevel}
                  onChange={(e) => onChange("experienceLevel", e.target.value)}
                  placeholder="Student / Fresher"
                />
              </div>
            </div>

            <h4 className="mt-6 text-lg font-extrabold text-slate-900 pb-3 border-b border-slate-100">
              Career Target & Core Skills
            </h4>
            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Target Job Role</label>
                <input
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-brandBlue focus:ring-2 focus:ring-blue-100"
                  value={form.targetRole}
                  onChange={(e) => onChange("targetRole", e.target.value)}
                  placeholder="e.g. Frontend Developer, Data Scientist"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Skills (Comma-separated)</label>
                <input
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-brandBlue focus:ring-2 focus:ring-blue-100"
                  value={form.skills}
                  onChange={(e) => onChange("skills", e.target.value)}
                  placeholder="React, JavaScript, Node.js, SQL, Tailwind, Python"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Short Profile Bio</label>
                <textarea
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs outline-none focus:border-brandBlue focus:ring-2 focus:ring-blue-100"
                  rows="3"
                  value={form.bio}
                  onChange={(e) => onChange("bio", e.target.value)}
                  placeholder="Tell recruiters about your key projects, passion areas, and internship interests..."
                />
              </div>
            </div>
          </article>
        </div>

        {/* Right Column: Links & Resume Management */}
        <div className="space-y-5">
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
            <h4 className="text-lg font-extrabold text-slate-900 pb-3 border-b border-slate-100">
              Professional Links
            </h4>
            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">LinkedIn Profile</label>
                <div className="relative">
                  <LinkIcon className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    className="h-10 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-xs outline-none focus:border-brandBlue"
                    value={form.linkedin}
                    onChange={(e) => onChange("linkedin", e.target.value)}
                    placeholder="https://linkedin.com/in/yourname"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">GitHub Profile</label>
                <div className="relative">
                  <LinkIcon className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    className="h-10 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-xs outline-none focus:border-brandBlue"
                    value={form.github}
                    onChange={(e) => onChange("github", e.target.value)}
                    placeholder="https://github.com/yourname"
                  />
                </div>
              </div>
            </div>
          </article>

          {/* Resume Management Box */}
          <article className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50/70 via-white to-indigo-50/70 p-5 shadow-card">
            <div className="flex items-center justify-between pb-3 border-b border-blue-100">
              <div className="flex items-center gap-2">
                <FileCheck className="h-5 w-5 text-brandBlue" />
                <h4 className="text-base font-extrabold text-slate-900">Resume Analyzer Status</h4>
              </div>
              <button
                type="button"
                className="rounded-xl bg-brandBlue px-3.5 py-1.5 text-xs font-bold text-white shadow-2xs hover:bg-[#3f52c7] transition"
                onClick={() => setModalOpen(true)}
              >
                {hasResume ? "Replace Resume" : "Upload Resume"}
              </button>
            </div>

            {hasResume ? (
              <div className="mt-4 space-y-3 text-xs">
                <div className="flex items-center justify-between rounded-xl bg-white border border-blue-100 p-3">
                  <div>
                    <p className="font-bold text-slate-800 truncate max-w-[180px]">
                      {currentUser?.profile?.uploadedResumeName || "sahyadri_cse_student_resume.pdf"}
                    </p>
                    <p className="text-[11px] text-slate-400">Verified & Extracted</p>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-1 font-extrabold text-emerald-800">
                    {resumeAnalysis?.score || 88}% Score
                  </span>
                </div>

                <div>
                  <p className="font-bold text-slate-700 mb-1.5">Parsed Skills Stack:</p>
                  <div className="flex flex-wrap gap-1">
                    {(resumeAnalysis?.extractedSkills || []).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-4 text-center p-3 text-xs text-slate-500">
                <p className="font-semibold text-slate-700">No resume uploaded yet</p>
                <p className="mt-1">Upload your resume or load the sample profile to activate role matching.</p>
                <button
                  type="button"
                  onClick={onLoadSampleResume}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-bold text-brandBlue shadow-2xs hover:bg-blue-50"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Load Sample CSE Resume
                </button>
              </div>
            )}
          </article>

          {/* Submit Profile */}
          <button
            type="submit"
            disabled={isSaving}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brandBlue py-3 text-sm font-bold text-white shadow-md hover:bg-[#3f52c7] transition disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{isSaving ? "Saving..." : "Save Profile Details"}</span>
          </button>
        </div>
      </form>

      <UploadResumeModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onUpload={async () => {
          const ok = await onResumeUpload(resumeFile);
          if (ok) {
            setModalOpen(false);
            setResumeFile(null);
          }
        }}
        onFileChange={setResumeFile}
      />
    </section>
  );
}

