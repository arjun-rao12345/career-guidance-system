import { Link, Outlet, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { TopNavbar } from "../components/TopNavbar";

export function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7fc]">
      <TopNavbar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <main className="flex-1">
        <div key={location.pathname} className="page-transition">
          <Outlet />
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-8 text-sm text-slate-500">
        <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="grid h-6 w-6 place-items-center rounded-md bg-[#2d4fb4] text-[10px] font-bold text-white">CG</div>
            <p className="font-semibold text-slate-700">Career Guidance System</p>
            <span className="text-slate-400">· VTU Project</span>
          </div>
          <div className="flex items-center gap-6 font-medium">
            <Link to="/" className="hover:text-brandBlue transition">Home</Link>
            <Link to="/about" className="hover:text-brandBlue transition">About Platform</Link>
            <Link to="/login" className="hover:text-brandBlue transition">Sign In</Link>
            <a href="mailto:career.guidance@vtu.edu.in" className="hover:text-brandBlue transition">Contact</a>
          </div>
          <p className="text-xs text-slate-400">© 2026 Sahyadri College of Engineering & Management</p>
        </div>
      </footer>
    </div>
  );
}

