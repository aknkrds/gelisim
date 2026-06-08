import { NavLink } from "react-router-dom";
import type { ModuleNavItem } from "../constants/modules";

type SidebarProps = {
  items: ModuleNavItem[];
  isOpen: boolean;
  onClose: () => void;
};

export function Sidebar({ items, isOpen, onClose }: SidebarProps) {
  return (
    <>
      <div
        className={[
          "fixed inset-0 z-40 bg-slate-950/60 transition-opacity lg:hidden",
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        ].join(" ")}
        onClick={onClose}
        aria-hidden={!isOpen}
      />

      <aside
        className={[
          "fixed left-0 top-0 z-50 h-full w-72 border-r border-slate-800 bg-slate-900 text-slate-100 transition-transform lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        ].join(" ")}
      >
        <div className="flex h-16 items-center gap-3 border-b border-slate-800 px-5">
          <div className="h-9 w-9 rounded-lg bg-indigo-600" />
          <div className="leading-tight">
            <div className="text-sm font-semibold tracking-wide">Gelişim Kozmetik</div>
            <div className="text-xs text-slate-300">ERP Admin Panel</div>
          </div>
        </div>

        <nav className="px-3 py-4">
          <ul className="space-y-1">
            {items.map((item) => (
              <li key={item.key}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    [
                      "flex items-center rounded-lg px-3 py-2 text-sm transition-colors",
                      isActive
                        ? "bg-slate-800 text-white"
                        : "text-slate-200 hover:bg-slate-800/70 hover:text-white"
                    ].join(" ")
                  }
                  onClick={onClose}
                >
                  <span className="truncate">{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
}

