import { useMemo, useState } from "react";
import { Outlet } from "react-router-dom";
import { moduleNavItems } from "../constants/modules";
import { Navbar } from "./Navbar";
import { Sidebar } from "./Sidebar";

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const user = useMemo(
    () => ({
      name: "Demo Kullanıcı",
      role: "Super Admin"
    }),
    []
  );

  return (
    <div className="flex h-full">
      <Sidebar items={moduleNavItems} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col lg:pl-72">
        <Navbar onOpenSidebar={() => setSidebarOpen(true)} user={user} />

        <main className="flex-1 bg-slate-50 px-4 py-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

