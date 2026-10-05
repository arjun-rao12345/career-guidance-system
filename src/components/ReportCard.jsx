import { Download, Eye, FileText, Share2, Sparkles } from "lucide-react";

export function ReportCard({ report, onPreview, onDownload, onShare }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition hover:border-blue-200 hover:shadow-lg">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-brandBlue">
            <FileText className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-lg font-extrabold text-slate-900">{report.title}</h4>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800">
                <Sparkles className="h-3 w-3" /> Ready
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Generated VTU Placement Readiness & Career Analysis Document
            </p>
          </div>
        </div>

        <div className="text-xs text-slate-500 font-medium sm:text-right shrink-0">
          <span className="font-bold text-slate-700">{report.date}</span>
          <p className="text-slate-400">PDF Document · {report.size}</p>
        </div>
      </div>

      <div className="mt-4">
        <p className="text-xs font-bold text-slate-700">Included Sections:</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {report.sections.map((section) => (
            <span
              key={section}
              className="rounded-full bg-blue-50 border border-blue-100 px-2.5 py-0.5 text-xs font-semibold text-[#375fad]"
            >
              {section}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] text-slate-400">Authorized Career Guidance Assessment</span>
        <div className="flex items-center gap-2">
          <button
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 transition"
            onClick={onPreview}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Preview</span>
          </button>
          <button
            className="inline-flex items-center gap-1.5 rounded-xl bg-brandBlue px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#3f52c7] transition"
            onClick={onDownload}
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download</span>
          </button>
          <button
            className="grid h-8 w-8 place-items-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-brandBlue transition"
            onClick={onShare}
            title="Share report"
          >
            <Share2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}

