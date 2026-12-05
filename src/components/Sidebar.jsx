import { Home, User, Sparkles, Briefcase, FileText, LogOut, Bot, Cpu } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import clsx from "clsx";
import { useAppContext } from "../services/AppContext";

const items = [
  ["Dashboard", "/app/dashboard", Home],
  ["AI Intelligence Hub", "/app/ai-hub", Cpu, true],
  ["AI Assistant", "/app/chat", Bot],
  ["Profile", "/app/profile", User],
  ["Recommendations", "/app/recommendations", Sparkles],
  ["Jobs", "/app/jobs", Briefcase],
  ["Reports", "/app/reports", FileText]
];

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, hasResume, logout } = useAppContext();

  return (
    <>
      {/* Mobile Horizontal Navigation Pills */}
      <div className="lg:hidden -mt-2 mb-4 overflow-x-auto pb-1 scrollbar-none">
        <nav className="flex items-center gap-2 min-w-max">
          {items.map(([label, to, Icon]) => {
            const active = location.pathname === to;
            return (
              <Link
                key={label}
                to={to}
                className={clsx(
                  "flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition shadow-xs",
                  active
                    ? "bg-brandBlue text-white shadow-sm"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                )}
              >
                <Icon className={clsx("h-4 w-4", active ? "text-white" : "text-slate-500")} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Desktop Sticky Workspace Sidebar */}
      <aside className="hidden lg:flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-card sticky top-[94px] h-[calc(100vh-118px)]">
        <div>
          <div className="mb-3 flex items-center justify-between px-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Workspace</p>
            {hasResume ? (
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200">
                Resume Active
              </span>
            ) : (
              <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 border border-amber-200">
                Setup Resume
              </span>
            )}
          </div>
          <nav className="grid gap-1.5 text-sm font-semibold text-slate-600">
            {items.map(([label, to, Icon, isAi]) => {
              const active = location.pathname === to;
              return (
                <Link
                  key={label}
                  to={to}
                  className={clsx(
                    "group flex items-center justify-between rounded-xl px-3 py-2.5 transition",
                    active
                      ? "bg-gradient-to-r from-[#dce8ff] to-[#eff5ff] text-[#2042a3] font-bold shadow-xs"
                      : "hover:bg-slate-100 hover:text-slate-900"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={clsx(
                        "grid h-8 w-8 place-items-center rounded-lg border transition",
                        active
                          ? "border-[#b0c8ff] bg-white text-[#2042a3] shadow-xs"
                          : isAi
                          ? "border-blue-200 bg-blue-50 text-brandBlue"
                          : "border-slate-200 bg-white text-slate-500 group-hover:border-slate-300"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span>{label}</span>
                  </div>
                  {isAi && (
                    <span className="rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-white shadow-xs">
                      LIVE
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-slate-100 pt-3 space-y-2.5">
          <Link
            to="/app/profile"
            className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-2.5 transition hover:bg-blue-50/50 hover:border-blue-100"
          >
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-brandBlue text-white font-bold text-xs shadow-xs">
              {currentUser?.name?.slice(0, 2)?.toUpperCase() || "US"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-slate-900">{currentUser?.name || "Student User"}</p>
              <p className="truncate text-[11px] text-slate-500">{currentUser?.profile?.targetRole || "Career Explorer"}</p>
            </div>
          </Link>
          <button
            onClick={() => {
              logout();
              navigate("/");
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-600 transition hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}

