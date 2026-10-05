import { Outlet, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { TopNavbar } from "../components/TopNavbar";
import { Sidebar } from "../components/Sidebar";

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7fc]">
      <TopNavbar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[250px_1fr] items-start">
          <Sidebar />
          <main className="min-w-0 flex-1">
            <div key={location.pathname} className="page-transition">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

