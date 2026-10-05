import { useState } from "react";
import { ArrowRight, BookOpen, CheckCircle2, GraduationCap, Mail, MapPin, Phone, Sparkles, User } from "lucide-react";
import { Link } from "react-router-dom";
import { useAppContext } from "../services/AppContext";

function InfoCard({ icon: Icon, title, text, tone = "blue" }) {
  const tones = {
    blue: "from-blue-500 to-indigo-600 text-blue-600 bg-blue-50 border-blue-100",
    purple: "from-indigo-500 to-purple-600 text-purple-600 bg-purple-50 border-purple-100",
    emerald: "from-emerald-500 to-teal-600 text-emerald-600 bg-emerald-50 border-emerald-100"
  };

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-card transition duration-200 hover:-translate-y-1">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brandBlue to-[#564be6] text-white shadow-sm mb-4">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="text-xl font-extrabold text-slate-900">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{text}</p>
    </article>
  );
}

export function AboutPage() {
  const { isAuth, showToast } = useAppContext();
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      showToast("Please fill in all contact form fields");
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(contactForm.email.trim())) {
      showToast("Enter a valid email address");
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      showToast("Thank you! Your message has been sent to the team.");
      setContactForm({ name: "", email: "", message: "" });
      setIsSubmitting(false);
    }, 400);
  };

  return (
    <div className="space-y-10 pb-12">
      {/* Hero Section */}
      <section className="smooth-enter mx-auto max-w-[1320px] px-4 pt-10 text-center sm:px-6 lg:px-8">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-xs font-bold text-[#2049ab]">
          <Sparkles className="h-3.5 w-3.5" /> VTU Academic Innovation 2026
        </span>
        <h1 className="mt-4 text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900">
          About Our <span className="text-brandBlue">Platform</span>
        </h1>
        <p className="mx-auto mt-4 max-w-3xl text-base sm:text-lg leading-relaxed text-slate-600">
          Developed by 5th Semester Computer Science & Engineering students under the guidance of Mrs. Srividya Bhat at Sahyadri College of Engineering &amp; Management, Mangalore.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-3 text-left">
          <InfoCard
            icon={GraduationCap}
            title="VTU Engineering Project"
            text="Designed specifically to help VTU engineering students bridge the gap between academic learning and high-impact placement opportunities."
            tone="blue"
          />
          <InfoCard
            icon={User}
            title="Academic Guidance"
            text="Mentored by Mrs. Srividya Bhat, Assistant Professor, ensuring pedagogical accuracy, strong architecture, and real-world placement utility."
            tone="purple"
          />
          <InfoCard
            icon={BookOpen}
            title="Sahyadri College Campus"
            text="Built at Sahyadri College of Engineering & Management, Mangalore, with direct student and placement officer feedback."
            tone="emerald"
          />
        </div>
      </section>

      {/* Key Highlights */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-card">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Project Highlights & Tech Stack</h2>
          <p className="mt-2 text-sm text-slate-500">Core architecture built with modern AI-driven full-stack standards.</p>
          
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl bg-[#f8fbff] border border-blue-100 p-4">
              <p className="text-xs font-bold uppercase text-brandBlue">Frontend</p>
              <p className="mt-1 text-lg font-bold text-slate-900">React 18 + Vite</p>
              <p className="mt-1 text-xs text-slate-500">Tailwind CSS, Lucide icons, responsive glassmorphism</p>
            </div>
            <div className="rounded-2xl bg-[#f8fbff] border border-blue-100 p-4">
              <p className="text-xs font-bold uppercase text-brandBlue">Backend</p>
              <p className="mt-1 text-lg font-bold text-slate-900">Python FastAPI</p>
              <p className="mt-1 text-xs text-slate-500">REST API, JSON data store, resume parser</p>
            </div>
            <div className="rounded-2xl bg-[#f8fbff] border border-blue-100 p-4">
              <p className="text-xs font-bold uppercase text-brandBlue">Resume AI</p>
              <p className="mt-1 text-lg font-bold text-slate-900">PDF.js & Mammoth</p>
              <p className="mt-1 text-xs text-slate-500">Client-side & server text extraction and keyword matching</p>
            </div>
            <div className="rounded-2xl bg-[#f8fbff] border border-blue-100 p-4">
              <p className="text-xs font-bold uppercase text-brandBlue">Matching</p>
              <p className="mt-1 text-lg font-bold text-slate-900">Adaptive Scoring</p>
              <p className="mt-1 text-xs text-slate-500">Dynamic role readiness calculation and skill gap detection</p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-card">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-brandBlue">Get In Touch</span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-slate-900">Reach Out To The Team</h2>
            <p className="mt-2 text-sm text-slate-500">
              Have questions, feedback, or need a project demo? Connect with us directly through the channels below.
            </p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <a
              href="mailto:career.guidance@vtu.edu.in"
              className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-[#f8fbff] p-4 transition hover:-translate-y-0.5 hover:border-blue-200"
            >
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-blue-100 text-brandBlue">
                <Mail className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-400 uppercase">Email Us</p>
                <p className="text-sm font-bold text-slate-800 truncate">career.guidance@vtu.edu.in</p>
              </div>
            </a>

            <a
              href="tel:+919876543210"
              className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-[#f8fbff] p-4 transition hover:-translate-y-0.5 hover:border-blue-200"
            >
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-600">
                <Phone className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-400 uppercase">Call Us</p>
                <p className="text-sm font-bold text-slate-800">+91 98765 43210</p>
              </div>
            </a>

            <a
              href="https://maps.google.com/?q=Sahyadri+College+of+Engineering+%26+Management+Mangalore"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-[#f8fbff] p-4 transition hover:-translate-y-0.5 hover:border-blue-200"
            >
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-purple-100 text-purple-600">
                <MapPin className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-400 uppercase">Location</p>
                <p className="text-sm font-bold text-slate-800 truncate">Sahyadri College, Mangalore</p>
              </div>
            </a>
          </div>

          <form
            className="mx-auto mt-8 max-w-2xl rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-[#f9fbff] p-6 shadow-xs"
            onSubmit={handleSubmit}
          >
            <h3 className="text-lg font-bold text-slate-900">Send Direct Message</h3>
            <div className="mt-4 grid gap-3">
              <input
                className="h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none focus:border-brandBlue focus:ring-2 focus:ring-blue-100"
                placeholder="Your Full Name"
                value={contactForm.name}
                onChange={(event) => setContactForm((prev) => ({ ...prev, name: event.target.value }))}
              />
              <input
                className="h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none focus:border-brandBlue focus:ring-2 focus:ring-blue-100"
                type="email"
                placeholder="Your Email Address"
                value={contactForm.email}
                onChange={(event) => setContactForm((prev) => ({ ...prev, email: event.target.value }))}
              />
              <textarea
                className="rounded-xl border border-slate-200 bg-white p-3.5 text-sm outline-none focus:border-brandBlue focus:ring-2 focus:ring-blue-100"
                rows="4"
                placeholder="Your Message or Project Query..."
                value={contactForm.message}
                onChange={(event) => setContactForm((prev) => ({ ...prev, message: event.target.value }))}
              ></textarea>
              <button
                type="submit"
                disabled={isSubmitting}
                className="h-11 rounded-xl bg-brandBlue px-5 text-sm font-bold text-white shadow-xs hover:bg-[#3f52c7] transition disabled:opacity-50"
              >
                {isSubmitting ? "Sending..." : "Submit Message"}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* CTA Footer Banner */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-brandBlue via-[#3d5ad8] to-brandPurple p-8 sm:p-12 text-center text-white shadow-card">
          <h2 className="text-3xl sm:text-4xl font-extrabold">Ready to Discover Your Career Direction?</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base text-white/90">
            Upload your resume, see matching high-demand roles, track skill gaps, and access verified jobs instantly.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={isAuth ? "/app/dashboard" : "/login"}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#23449d] shadow-sm transition hover:bg-slate-100"
            >
              {isAuth ? "Enter Workspace" : "Get Started Free"}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/"
              className="rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

