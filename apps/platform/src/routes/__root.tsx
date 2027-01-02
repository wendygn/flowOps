import { createRootRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";

export const Route = createRootRoute({
  component: RootLayout,
});

function RootLayout() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isAuthPage = pathname === "/signin" || pathname === "/signup";
  const isOrderPage = pathname.startsWith("/orders/");

  if (isAuthPage || isOrderPage) {
    return (
      <div className="min-h-dvh bg-white text-slate-900">
        <Outlet />
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200/70 bg-white/80 px-5 py-3 backdrop-blur">
        <Link to="/" className="font-semibold tracking-tight">
          flowOps
        </Link>
        <nav className="flex items-center gap-4 text-sm text-slate-500">
          <Link to="/signin" className="transition-colors hover:text-slate-900">
            Masuk
          </Link>
          <Link to="/signup" className="transition-colors hover:text-slate-900">
            Daftar
          </Link>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-8 sm:px-8">
        <Outlet />
      </main>
    </div>
  );
}
