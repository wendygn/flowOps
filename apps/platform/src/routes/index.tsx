import { createFileRoute, Navigate } from "@tanstack/react-router";
import { authClient } from "../lib/auth-client";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[linear-gradient(180deg,#eaf4ff_0%,#f7fbff_32%,#ffffff_70%)] px-6 text-center text-sm text-slate-500">
        Memuat…
      </div>
    );
  }

  if (!session?.user) {
    return <Navigate to="/signin" replace />;
  }

  return <Navigate to="/orders/new" replace />;
}
