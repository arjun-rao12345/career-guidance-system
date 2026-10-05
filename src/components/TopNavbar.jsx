import { Link, useLocation, useNavigate } from "react-router-dom";
import { Bot, Briefcase, FileText, Home, LogOut, Menu, Sparkles, User, UserRound, X } from "lucide-react";
import clsx from "clsx";
import { useAppContext } from "../services/AppContext";

export function TopNavbar({ mobileOpen, setMobileOpen }) {
  const { isAuth, currentUser, logout } = useAppContext();
  const location = useLocation();
  const navigate = useNavigate();

  const onGoDashboard = () => {
    if (!isAuth) {
      navigate("/login");
      return;
    }
    navigate("/app/dashboard");
  };

  const navItems = [
    { label: "Home", to: "/" },
    { label: "Features", to: "/#features", hash: "features" },
    { label: "About", to: "/about" },
    { label: "Contact", to: "/#contact", hash: "contact" }
  ];

  const handleNavClick = (e, item) => {
    if (item.hash) {
      e.preventDefault();
      if (location.pathname === "/") {
        const el = document.getElementById(item.hash);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
          window.history.replaceState(null, "", `/#${item.hash}`);
        }
      } else {
        navigate(`/#${item.hash}`);
        setTimeout(() => {
          const el = document.getElementById(item.hash);
          if (el) el.scrollIntoView({ behavior: "smooth" });
        }, 100);
      }
      if (setMobileOpen) setMobileOpen(false);
    }
  };

  const isItemActive = (item) => {
    if (item.to === "/") {
      return location.pathname === "/" && !location.hash;
    }
    if (item.to === "/about") {
      return location.pathname === "/about";
    }
    if (item.hash) {
      return location.pathname === "/" && location.hash === `#${item.hash}`;
    }
    return location.pathname === item.to;
  };

  const isAppRoute = location.pathname.startsWith("/app");

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur shadow-xs">
      <div className="mx-auto flex h-[74px] max-w-[1320px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="group flex items-center gap-3 transition">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#3f6cd8] to-[#2d4fb4] text-sm font-extrabold text-white shadow-sm transition group-hover:scale-105">
            CG
          </div>
          <div className="flex flex-col">
            <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#2d4fb4]">Career Guidance</span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">AI Placement System</span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1.5 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              onClick={(e) => handleNavClick(e, item)}
              className={clsx(
                "rounded-lg px-3.5 py-2 text-sm font-semibold transition",
                isItemActive(item)
                  ? "bg-[#e7efff] text-brandBlue shadow-xs"
                  : "text-slate-600 hover:bg-slate-100 hover:text-brandBlue"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {isAuth ? (
            <Link
              to="/app/profile"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-sm font-semibold text-slate-700 transition hover:border-brandBlue hover:bg-blue-50"
              title="View your profile"
            >
              <div className="grid h-6 w-6 place-items-center rounded-full bg-brandBlue text-xs text-white">
                <UserRound className="h-3.5 w-3.5" />
              </div>
              <span className="max-w-[120px] truncate">{currentUser?.name || "User"}</span>
            </Link>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-500">
              <UserRound className="h-3.5 w-3.5 text-slate-400" />
              Guest Mode
            </span>
          )}

          <button
            className={clsx(
              "rounded-lg border px-4 py-2 text-sm font-semibold transition",
              isAppRoute
                ? "border-brandBlue bg-brandBlue text-white shadow-xs"
                : "border-slate-200 text-slate-700 hover:border-brandBlue hover:text-brandBlue hover:bg-slate-50"
            )}
            onClick={onGoDashboard}
          >
            Dashboard
          </button>

          <div className="h-5 w-px bg-slate-200"></div>

          {isAuth ? (
            <button
              className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-rose-50 hover:text-rose-600"
              onClick={() => {
                logout();
                navigate("/");
              }}
              title="Sign out of your account"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          ) : (
            <Link
              to="/login"
              className="rounded-lg bg-brandBlue px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[#3f52c7]"
            >
              Sign In
            </Link>
          )}
        </div>

        <button
          className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 text-slate-700 lg:hidden hover:bg-slate-50"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white/95 p-4 shadow-lg backdrop-blur lg:hidden animate-fadeIn">
          <div className="grid gap-2 text-sm font-semibold text-slate-700">
            <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Navigation</div>
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={(e) => handleNavClick(e, item)}
                className={clsx(
                  "flex items-center justify-between rounded-lg px-3 py-2.5 transition",
                  isItemActive(item) ? "bg-[#e7efff] text-brandBlue" : "hover:bg-slate-100"
                )}
              >
                <span>{item.label}</span>
              </Link>
            ))}

            {isAuth && (
              <>
                <div className="mt-3 border-t border-slate-100 pt-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Workspace Pages
                </div>
                <Link
                  to="/app/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className={clsx(
                    "flex items-center gap-2.5 rounded-lg px-3 py-2",
                    location.pathname === "/app/dashboard" ? "bg-[#e7efff] text-brandBlue" : "hover:bg-slate-100"
                  )}
                >
                  <Home className="h-4 w-4" /> Dashboard
                </Link>
                <Link
                  to="/app/chat"
                  onClick={() => setMobileOpen(false)}
                  className={clsx(
                    "flex items-center justify-between rounded-lg px-3 py-2",
                    location.pathname === "/app/chat" ? "bg-[#e7efff] text-brandBlue font-bold" : "hover:bg-slate-100"
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <Bot className="h-4 w-4 text-brandBlue" /> AI Career Assistant
                  </div>
                  <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[9px] font-extrabold uppercase text-white">LIVE</span>
                </Link>
                <Link
                  to="/app/profile"
                  onClick={() => setMobileOpen(false)}
                  className={clsx(
                    "flex items-center gap-2.5 rounded-lg px-3 py-2",
                    location.pathname === "/app/profile" ? "bg-[#e7efff] text-brandBlue" : "hover:bg-slate-100"
                  )}
                >
                  <User className="h-4 w-4" /> Profile &amp; Resume
                </Link>
                <Link
                  to="/app/recommendations"
                  onClick={() => setMobileOpen(false)}
                  className={clsx(
                    "flex items-center gap-2.5 rounded-lg px-3 py-2",
                    location.pathname === "/app/recommendations" ? "bg-[#e7efff] text-brandBlue" : "hover:bg-slate-100"
                  )}
                >
                  <Sparkles className="h-4 w-4" /> Career Recommendations
                </Link>
                <Link
                  to="/app/jobs"
                  onClick={() => setMobileOpen(false)}
                  className={clsx(
                    "flex items-center gap-2.5 rounded-lg px-3 py-2",
                    location.pathname === "/app/jobs" ? "bg-[#e7efff] text-brandBlue" : "hover:bg-slate-100"
                  )}
                >
                  <Briefcase className="h-4 w-4" /> Jobs Integration
                </Link>
                <Link
                  to="/app/reports"
                  onClick={() => setMobileOpen(false)}
                  className={clsx(
                    "flex items-center gap-2.5 rounded-lg px-3 py-2",
                    location.pathname === "/app/reports" ? "bg-[#e7efff] text-brandBlue" : "hover:bg-slate-100"
                  )}
                >
                  <FileText className="h-4 w-4" /> Progress Reports
                </Link>
              </>
            )}

            <div className="mt-3 border-t border-slate-100 pt-3 flex gap-2">
              {isAuth ? (
                <button
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-rose-700"
                  onClick={() => {
                    logout();
                    navigate("/");
                    setMobileOpen(false);
                  }}
                >
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              ) : (
                <Link
                  to="/login"
                  className="flex w-full items-center justify-center rounded-lg bg-brandBlue px-3 py-2.5 text-white"
                  onClick={() => setMobileOpen(false)}
                >
                  Sign In / Register
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

