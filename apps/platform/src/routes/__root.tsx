import { createRootRoute, Link, Outlet } from "@tanstack/react-router";

export const Route = createRootRoute({
  component: () => (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
        <Link to="/" className="font-semibold tracking-tight">
          flowOps
        </Link>
        <nav className="flex gap-4 text-sm text-slate-400">
          <Link to="/signin" className="hover:text-slate-100">
            Sign in
          </Link>
          <Link to="/signup" className="hover:text-slate-100">
            Sign up
          </Link>
        </nav>
      </header>
      <main className="p-6">
        <Outlet />
      </main>
    </div>
  ),
});
