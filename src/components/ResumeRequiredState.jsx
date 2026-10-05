import { FileSearch, Sparkles, Upload } from "lucide-react";
import { useAppContext } from "../services/AppContext";

export function ResumeRequiredState({ title, description, actionLabel, onAction }) {
  const { onLoadSampleResume } = useAppContext();

  return (
    <section className="rounded-3xl border border-dashed border-blue-200 bg-gradient-to-b from-white via-[#f7faff] to-[#f0f6ff] p-8 sm:p-12 text-center shadow-card">
      <div className="mx-auto max-w-xl">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-blue-100 text-brandBlue shadow-sm mb-4">
          <FileSearch className="h-8 w-8" />
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100/70 border border-blue-200 px-3.5 py-1 text-xs font-bold text-[#234fab]">
          <Sparkles className="h-3.5 w-3.5" /> Resume Analysis Required
        </span>
        <h3 className="mt-4 text-2xl sm:text-3xl font-extrabold text-slate-900">{title}</h3>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">{description}</p>
        
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-xl bg-brandBlue px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#3f52c7] hover:shadow-lg"
            onClick={onAction}
          >
            <Upload className="h-4 w-4" />
            {actionLabel}
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-5 py-3 text-sm font-bold text-[#234fab] shadow-xs transition hover:bg-blue-50"
            onClick={onLoadSampleResume}
          >
            <Sparkles className="h-4 w-4 text-brandBlue" />
            Load Sample CSE Resume
          </button>
        </div>
      </div>
    </section>
  );
}

