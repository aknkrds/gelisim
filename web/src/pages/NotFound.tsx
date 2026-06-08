import { Link } from "react-router-dom";

export function NotFound() {
  return (
    <div className="mx-auto w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="text-xl font-semibold text-slate-900">Sayfa bulunamadı</div>
      <div className="mt-2 text-slate-600">Aradığınız sayfa mevcut değil.</div>
      <Link
        to="/dashboard"
        className="mt-6 inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        Dashboard’a dön
      </Link>
    </div>
  );
}

