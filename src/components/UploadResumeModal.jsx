import { useState } from "react";
import { FileCheck, FileText, Sparkles, UploadCloud, X } from "lucide-react";
import { useAppContext } from "../services/AppContext";

export function UploadResumeModal({ open, onClose, onUpload, onFileChange }) {
  const { onLoadSampleResume } = useAppContext();
  const [selectedFileName, setSelectedFileName] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!open) {
    return null;
  }

  const handleFile = (file) => {
    if (file) {
      setSelectedFileName(file.name);
      onFileChange(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleSampleClick = () => {
    onLoadSampleResume();
    onClose();
  };

  const handleUploadSubmit = async () => {
    setIsSubmitting(true);
    await onUpload();
    setIsSubmitting(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4 backdrop-blur-xs animate-fadeIn"
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl transition-all">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-brandBlue">
              <UploadCloud className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-xl font-extrabold text-slate-900">Upload Resume</h4>
              <p className="text-xs text-slate-500">AI parser extracts skills & role readiness</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition cursor-pointer ${
              isDragging
                ? "border-brandBlue bg-blue-50/50"
                : selectedFileName
                ? "border-emerald-300 bg-emerald-50/40"
                : "border-slate-200 bg-slate-50/70 hover:bg-slate-50 hover:border-slate-300"
            }`}
          >
            <input
              type="file"
              accept=".pdf,.docx,.txt,.md"
              className="absolute inset-0 opacity-0 cursor-pointer"
              onChange={(e) => handleFile(e.target.files[0] || null)}
            />
            {selectedFileName ? (
              <div className="flex flex-col items-center">
                <div className="grid h-12 w-12 place-items-center rounded-full bg-emerald-100 text-emerald-600 mb-2">
                  <FileCheck className="h-6 w-6" />
                </div>
                <p className="text-sm font-bold text-slate-800 truncate max-w-xs">{selectedFileName}</p>
                <p className="text-xs text-emerald-600 font-semibold mt-1">Ready to analyze</p>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <div className="grid h-12 w-12 place-items-center rounded-full bg-blue-100 text-brandBlue mb-2">
                  <FileText className="h-6 w-6" />
                </div>
                <p className="text-sm font-bold text-slate-700">Click to browse or drop your resume here</p>
                <p className="text-xs text-slate-400 mt-1">Supports PDF, DOCX, TXT (Max 10MB)</p>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-blue-100 bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs">
              <Sparkles className="h-4 w-4 text-brandBlue shrink-0" />
              <span className="text-slate-700 font-medium">Want to test instantly without uploading a file?</span>
            </div>
            <button
              type="button"
              onClick={handleSampleClick}
              className="shrink-0 rounded-lg bg-white border border-blue-200 px-3 py-1.5 text-xs font-bold text-[#2d4fb4] shadow-2xs hover:bg-blue-50 transition"
            >
              Use Sample CSE Resume
            </button>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              className="rounded-xl bg-brandBlue px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#3f52c7] transition disabled:opacity-50"
              onClick={handleUploadSubmit}
            >
              {isSubmitting ? "Analyzing..." : "Analyze Resume"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

