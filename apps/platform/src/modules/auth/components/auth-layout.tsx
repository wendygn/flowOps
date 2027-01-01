import { Link } from "@tanstack/react-router";
import type { AuthLayoutProps } from "../types";

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-[linear-gradient(180deg,#eaf4ff_0%,#f7fbff_42%,#ffffff_100%)]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-28 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-sky-200/50 blur-3xl" />
        <div className="absolute top-1/3 -left-24 h-64 w-64 rounded-full bg-white blur-3xl" />
        <div className="absolute top-1/2 -right-24 h-80 w-80 rounded-full bg-sky-100/70 blur-3xl" />
        <div className="absolute -bottom-28 left-1/2 h-72 w-[40rem] -translate-x-1/2 rounded-full bg-white blur-3xl" />
      </div>

      <header className="relative z-10 px-5 pt-5 sm:px-8 sm:pt-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold tracking-tight text-slate-900"
        >
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-slate-900 text-white">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M4 7h11l-3-3" />
              <path d="M20 17H9l3 3" />
            </svg>
          </span>
          flowOps
        </Link>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-8 sm:px-6">
        <section className="w-full max-w-[400px] rounded-[28px] border border-white/80 bg-white/70 p-6 shadow-[0_24px_60px_-28px_rgba(15,23,42,0.28)] backdrop-blur-xl sm:p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-900 shadow-[0_8px_20px_-10px_rgba(15,23,42,0.35)] ring-1 ring-slate-200/80">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
              <path d="M10 17l5-5-5-5" />
              <path d="M15 12H3" />
            </svg>
          </div>

          <div className="mt-5 text-center">
            <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
              {title}
            </h1>
            <p className="mx-auto mt-1.5 max-w-[17rem] text-sm leading-relaxed text-slate-500">
              {subtitle}
            </p>
          </div>

          <div className="mt-6">{children}</div>

          <p className="mt-6 text-center text-sm text-slate-500">{footer}</p>
        </section>
      </main>
    </div>
  );
}
