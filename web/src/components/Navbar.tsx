type NavbarProps = {
  onOpenSidebar: () => void;
  user: {
    name: string;
    role: string;
  };
};

export function Navbar({ onOpenSidebar, user }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/80 px-4 backdrop-blur lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"
          onClick={onOpenSidebar}
          aria-label="Menüyü aç"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M4 6h16M4 12h16M4 18h16"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>

        <div className="leading-tight">
          <div className="text-sm font-semibold text-slate-900">Admin Panel</div>
          <div className="text-xs text-slate-500">Gelişim Kozmetik ERP</div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <div className="text-sm font-semibold text-slate-900">{user.name}</div>
          <div className="text-xs text-slate-500">{user.role}</div>
        </div>
        <div className="h-10 w-10 rounded-full bg-slate-200" aria-hidden="true" />
      </div>
    </header>
  );
}

