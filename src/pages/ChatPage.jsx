import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import clsx from "clsx";
import {
  Bot,
  Send,
  Sparkles,
  RefreshCw,
  Copy,
  Check,
  Trash2,
  Download,
  ArrowRight,
  ShieldCheck,
  FileSearch,
  Zap,
  Info,
  ChevronDown,
  ChevronUp,
  Briefcase,
  Layers,
  GraduationCap
} from "lucide-react";
import { useAppContext } from "../services/AppContext";
import { sendChatMessage, fetchChatStatus } from "../services/careerService";
import { generateClientCareerResponse } from "../services/aiChatService";

const SUGGESTED_PROMPTS = [
  {
    icon: "🎯",
    label: "Which career is best for me?",
    prompt: "Which career is best for me based on my current skills, education, and resume profile?"
  },
  {
    icon: "🔍",
    label: "Analyze my skill gaps",
    prompt: "Analyze my skill gaps in detail and tell me what critical technologies I need to learn next."
  },
  {
    icon: "🗺️",
    label: "Create a roadmap for AI Engineer",
    prompt: "Create a detailed 12-week learning roadmap for an AI Engineer role starting from my current skill level."
  },
  {
    icon: "📄",
    label: "Improve my resume",
    prompt: "How can I improve my resume bullet points and format to pass ATS screening for top tech companies?"
  },
  {
    icon: "💼",
    label: "Prepare me for an interview",
    prompt: "Give me a structured interview preparation strategy covering DSA, Core CS fundamentals, and System Design."
  },
  {
    icon: "💡",
    label: "Suggest projects for my career",
    prompt: "Suggest 3 unique, high-impact portfolio projects that will stand out to recruiters for my target role."
  }
];

export function ChatPage() {
  const navigate = useNavigate();
  const { currentUser, resumeAnalysis, recommendations, showToast, hasResume } = useAppContext();

  const storageKey = currentUser ? `cgs_chat_history_${currentUser.id}` : "cgs_chat_history_guest";

  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return [
      {
        id: "welcome-msg",
        role: "assistant",
        content: `### 👋 Hello ${currentUser?.name ? currentUser.name.split(" ")[0] : "there"}! I'm your AI Career Counselor.

I have analyzed your active profile and parsed resume (**${resumeAnalysis?.filename || "Default Profile"}**). 

Here is what I can do for you:
* 🎯 **Evaluate Role Fit:** Identify high-growth careers matching your exact skill stack.
* 🔍 **Deep Skill Gap Analysis:** Pinpoint missing technologies between your resume and top job requirements.
* 🗺️ **Personalized Roadmaps:** Create structured step-by-step preparation guides for technical placement.
* 💼 **Interview & Resume Prep:** Review your project bullet points and provide mock technical questions.

How can I assist your career journey today?`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        provider: "cgs-assistant"
      }
    ];
  });

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [showContextDetails, setShowContextDetails] = useState(false);
  const [aiStatus, setAiStatus] = useState({
    online: true,
    provider: "Career Guidance Intelligence Engine",
    model: "cgs-career-reasoner-v1",
    has_api_key: false
  });

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  // Save messages to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(messages));
    } catch {
      // LocalStorage error ignore
    }
  }, [messages, storageKey]);

  // Check AI engine status on mount
  useEffect(() => {
    async function checkStatus() {
      try {
        const status = await fetchChatStatus();
        if (status) setAiStatus(status);
      } catch {
        // Backend not reachable, default offline/local
      }
    }
    checkStatus();
  }, []);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Adjust textarea height
  const handleInputChange = (e) => {
    setInput(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 140)}px`;
    }
  };

  const handleSendMessage = async (textToSend = null) => {
    const text = (textToSend || input).trim();
    if (!text || loading) return;

    const userMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    setLoading(true);

    // Build context object
    const userContext = {
      name: currentUser?.name || "Student",
      email: currentUser?.email || "",
      university: currentUser?.profile?.university || "Sahyadri College of Engineering & Management",
      degree: currentUser?.profile?.degree || "B.E. Computer Science & Engineering",
      graduationYear: currentUser?.profile?.graduationYear || "2027",
      targetRole: currentUser?.profile?.targetRole || "Software Developer",
      experienceLevel: currentUser?.profile?.experienceLevel || "Student / Fresher",
      bio: currentUser?.profile?.bio || "",
      skills: currentUser?.profile?.skills || [],
      resumeAnalysis: resumeAnalysis || null,
      recommendations: recommendations || []
    };

    try {
      // Convert messages to format backend expects
      const payloadMessages = newMessages.map((m) => ({
        role: m.role,
        content: m.content
      }));

      const response = await sendChatMessage(payloadMessages, userContext);

      const assistantMessage = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        content: response.content || "I have analyzed your request. Let me know if you need more details!",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        provider: response.provider || "cgs-assistant",
        model: response.model || aiStatus.model
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      console.error("Chat error:", err);
      const fallbackContent = generateClientCareerResponse(newMessages, userContext);
      const fallbackMessage = {
        id: `ai-local-${Date.now()}`,
        role: "assistant",
        content: fallbackContent,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        provider: "cgs-intelligent-engine",
        model: "cgs-career-reasoner-v1"
      };
      setMessages((prev) => [...prev, fallbackMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    showToast("Response copied to clipboard");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRetry = () => {
    if (messages.length < 2) return;
    // Find last user message
    const lastUserMsg = [...messages].reverse().find((m) => m.role === "user");
    if (lastUserMsg) {
      // Remove last assistant message if it was an error or retry
      const trimmed = messages.slice(0, -1);
      setMessages(trimmed);
      handleSendMessage(lastUserMsg.content);
    }
  };

  const handleClearChat = () => {
    if (window.confirm("Are you sure you want to clear your current conversation history?")) {
      const resetMessages = [
        {
          id: `welcome-${Date.now()}`,
          role: "assistant",
          content: `### 🔄 Conversation Cleared

Ready for a new career counseling session! What topic would you like to explore?`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        }
      ];
      setMessages(resetMessages);
      localStorage.removeItem(storageKey);
      showToast("Chat history cleared");
    }
  };

  const handleExportChat = () => {
    const textContent = messages
      .map((m) => `[${m.timestamp}] ${m.role === "user" ? "USER" : "AI CAREER COUNSELOR"}:\n${m.content}\n\n${"-".repeat(50)}\n`)
      .join("\n");

    const blob = new Blob([textContent], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Career_Counseling_Session_${new Date().toISOString().slice(0, 10)}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Chat transcript downloaded as Markdown");
  };

  return (
    <section className="space-y-4">
      {/* Top Header Card */}
      <div className="smooth-enter rounded-[28px] border border-slate-200/90 bg-white/95 p-5 shadow-card backdrop-blur">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-tr from-brandBlue via-[#3359db] to-cyan-500 text-white shadow-md">
              <Bot className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">AI Career Assistant</h3>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Live LLM Engine
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Powered by Career Intelligence &amp; Resume Context • Personalizing for {currentUser?.name || "Student"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportChat}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
              title="Download conversation transcript"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Transcript</span>
            </button>
            <button
              type="button"
              onClick={handleClearChat}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
              title="Clear conversation"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        {/* Dynamic User Profile Context Accordion */}
        <div className="mt-4 rounded-2xl border border-slate-200/80 bg-gradient-to-r from-blue-50/70 via-slate-50/50 to-indigo-50/70 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-brandBlue">
                <ShieldCheck className="h-4 w-4 text-brandBlue" />
                Active Personalization:
              </span>
              <span className="rounded-lg bg-white px-2.5 py-1 font-semibold text-slate-700 shadow-xs border border-slate-200">
                {currentUser?.profile?.university || "Sahyadri CSE"}
              </span>
              <span className="rounded-lg bg-white px-2.5 py-1 font-semibold text-slate-700 shadow-xs border border-slate-200">
                Target: {currentUser?.profile?.targetRole || "Software Developer"}
              </span>
              <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-bold text-emerald-700 shadow-xs border border-emerald-200">
                Resume Score: {resumeAnalysis?.score || 88}%
              </span>
              <span className="rounded-lg bg-white px-2.5 py-1 font-semibold text-slate-600 shadow-xs border border-slate-200">
                {resumeAnalysis?.extractedSkills?.length || 8} Detected Skills
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowContextDetails(!showContextDetails)}
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-brandBlue transition"
            >
              <span>{showContextDetails ? "Hide Context" : "View Detected Skills"}</span>
              {showContextDetails ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>

          {showContextDetails && (
            <div className="mt-3 border-t border-slate-200/60 pt-3 grid gap-3 sm:grid-cols-2 text-xs">
              <div className="rounded-xl bg-white p-3 border border-slate-200 shadow-xs">
                <p className="font-bold text-slate-800 flex items-center gap-1.5 mb-2">
                  <Layers className="h-3.5 w-3.5 text-brandBlue" /> Detected Skills in Context:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(resumeAnalysis?.extractedSkills || ["React", "JavaScript", "Python", "SQL", "Node.js"]).map((s) => (
                    <span key={s} className="rounded-md bg-blue-50 px-2 py-0.5 font-medium text-blue-700 border border-blue-100">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-white p-3 border border-slate-200 shadow-xs">
                <p className="font-bold text-slate-800 flex items-center gap-1.5 mb-2">
                  <Briefcase className="h-3.5 w-3.5 text-amber-600" /> Skill Gaps Being Tracked:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(resumeAnalysis?.missing || ["System Design", "Cloud Computing", "CI/CD"]).map((g) => (
                    <span key={g} className="rounded-md bg-amber-50 px-2 py-0.5 font-medium text-amber-800 border border-amber-200">
                      {g}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Container */}
      <div className="rounded-[28px] border border-slate-200 bg-white shadow-card flex flex-col h-[640px] overflow-hidden">
        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 scrollbar-thin">
          {messages.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={msg.id}
                className={clsx(
                  "flex gap-3 sm:gap-4 max-w-4xl",
                  isUser ? "ml-auto flex-row-reverse" : "mr-auto"
                )}
              >
                {/* Avatar */}
                <div
                  className={clsx(
                    "grid h-9 w-9 shrink-0 place-items-center rounded-xl text-xs font-extrabold shadow-sm",
                    isUser
                      ? "bg-slate-900 text-white"
                      : "bg-gradient-to-tr from-brandBlue to-cyan-500 text-white"
                  )}
                >
                  {isUser ? (
                    currentUser?.name?.slice(0, 2)?.toUpperCase() || "ME"
                  ) : (
                    <Bot className="h-5 w-5" />
                  )}
                </div>

                {/* Bubble Container */}
                <div
                  className={clsx(
                    "group relative flex flex-col rounded-[22px] px-4 py-3.5 text-sm shadow-xs transition",
                    isUser
                      ? "bg-gradient-to-br from-brandBlue to-[#2848b8] text-white max-w-[85%] sm:max-w-[75%]"
                      : "bg-[#f9fbff] text-slate-800 border border-slate-200/90 max-w-[95%] sm:max-w-[88%]"
                  )}
                >
                  {/* Sender & Timestamp */}
                  <div
                    className={clsx(
                      "flex items-center justify-between gap-3 text-[11px] mb-1.5 pb-1 border-b",
                      isUser ? "text-white/70 border-white/10" : "text-slate-400 border-slate-100"
                    )}
                  >
                    <span className="font-bold">
                      {isUser ? "You" : "Antigravity Career AI"}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span>{msg.timestamp}</span>
                      {!isUser && msg.model && (
                        <span className="hidden sm:inline-block rounded bg-blue-50 border border-blue-200 px-1.5 py-0.2 text-[10px] font-semibold text-blue-700">
                          {msg.model}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Message Content */}
                  <div
                    className={clsx(
                      "prose prose-sm max-w-none break-words leading-relaxed",
                      isUser ? "text-white prose-invert" : "text-slate-800 prose-slate"
                    )}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    ) : (
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          h3: ({ node, ...props }) => (
                            <h3 className="text-base font-extrabold text-slate-900 mt-3 mb-1.5" {...props} />
                          ),
                          h4: ({ node, ...props }) => (
                            <h4 className="text-sm font-bold text-slate-900 mt-2 mb-1" {...props} />
                          ),
                          ul: ({ node, ...props }) => (
                            <ul className="list-disc list-inside space-y-1 my-2 text-slate-700" {...props} />
                          ),
                          ol: ({ node, ...props }) => (
                            <ol className="list-decimal list-inside space-y-1 my-2 text-slate-700" {...props} />
                          ),
                          li: ({ node, ...props }) => (
                            <li className="text-slate-700 leading-normal" {...props} />
                          ),
                          strong: ({ node, ...props }) => (
                            <strong className="font-bold text-slate-900" {...props} />
                          ),
                          code: ({ node, inline, ...props }) => (
                            inline ? (
                              <code className="rounded bg-blue-50 px-1.5 py-0.5 font-mono text-xs text-blue-800 border border-blue-100" {...props} />
                            ) : (
                              <pre className="rounded-xl bg-slate-900 p-3 text-xs text-slate-100 font-mono overflow-x-auto my-2 border border-slate-800" {...props} />
                            )
                          ),
                          table: ({ node, ...props }) => (
                            <div className="overflow-x-auto my-3">
                              <table className="min-w-full text-xs border border-slate-200 rounded-lg overflow-hidden" {...props} />
                            </div>
                          ),
                          th: ({ node, ...props }) => (
                            <th className="bg-slate-100 px-3 py-2 text-left font-bold text-slate-700 border-b border-slate-200" {...props} />
                          ),
                          td: ({ node, ...props }) => (
                            <td className="px-3 py-2 border-b border-slate-100 text-slate-600" {...props} />
                          ),
                          hr: ({ node, ...props }) => (
                            <hr className="my-3 border-slate-200" {...props} />
                          )
                        }}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    )}
                  </div>

                  {/* Assistant Actions Bar */}
                  {!isUser && (
                    <div className="mt-3 flex items-center justify-end gap-1 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.id, msg.content)}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition"
                        title="Copy message"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            <span className="text-emerald-600">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={handleRetry}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition"
                        title="Regenerate this answer"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>Retry</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Typing Indicator */}
          {loading && (
            <div className="flex items-start gap-3 sm:gap-4 max-w-2xl mr-auto">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-tr from-brandBlue to-cyan-500 text-white shadow-sm">
                <Bot className="h-5 w-5 animate-pulse" />
              </div>
              <div className="rounded-[22px] bg-[#f9fbff] border border-slate-200 p-4 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold text-brandBlue">
                  <Sparkles className="h-4 w-4 animate-spin text-brandBlue" />
                  <span>Analyzing your resume &amp; career matrix...</span>
                </div>
                <div className="mt-2.5 flex items-center gap-1.5">
                  <div className="h-2 w-2 rounded-full bg-brandBlue animate-bounce"></div>
                  <div className="h-2 w-2 rounded-full bg-brandBlue animate-bounce [animation-delay:0.2s]"></div>
                  <div className="h-2 w-2 rounded-full bg-brandBlue animate-bounce [animation-delay:0.4s]"></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggested Prompts */}
        <div className="border-t border-slate-200 bg-slate-50/90 p-2.5 px-4 overflow-x-auto scrollbar-none">
          <div className="flex items-center gap-2 min-w-max">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Zap className="h-3.5 w-3.5 text-amber-500" /> Quick Prompts:
            </span>
            {SUGGESTED_PROMPTS.map((item) => (
              <button
                key={item.label}
                type="button"
                disabled={loading}
                onClick={() => handleSendMessage(item.prompt)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-brandBlue hover:text-brandBlue hover:bg-blue-50/50 disabled:opacity-50"
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Input Bar */}
        <div className="p-3.5 sm:p-4 bg-white border-t border-slate-200">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-end gap-2 sm:gap-3"
          >
            <div className="relative flex-1">
              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder="Ask about careers, skill gaps, learning roadmaps, interview questions..."
                className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brandBlue focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-100 transition shadow-inner"
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brandBlue text-white shadow-md transition hover:bg-[#3448c2] disabled:opacity-40 disabled:hover:bg-brandBlue cursor-pointer"
              title="Send message (Enter)"
            >
              <Send className="h-5 w-5" />
            </button>
          </form>

          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 px-1">
            <span>Press <strong>Enter ↵</strong> to send, <strong>Shift + Enter</strong> for new line</span>
            <span>Context-Aware • Tailored for VTU / Engineering Students</span>
          </div>
        </div>
      </div>
    </section>
  );
}
