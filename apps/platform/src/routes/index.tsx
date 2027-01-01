import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@flowops/ui";
import { authClient } from "../lib/auth-client";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">flowOps platform</h1>
        <p className="text-slate-500">Memuat sesi...</p>
      </div>
    );
  }

  if (session?.user) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">flowOps platform</h1>
        <div className="space-y-3">
          <p className="text-slate-600">
            Signed in as <span className="font-medium">{session.user.name}</span> (
            {session.user.email})
          </p>
          <Button type="button" onClick={() => void authClient.signOut()}>
            Sign out
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">flowOps platform</h1>
      <div className="flex gap-4">
        <Link to="/signin" className="text-slate-900 underline underline-offset-4">
          Masuk
        </Link>
        <Link to="/signup" className="text-slate-900 underline underline-offset-4">
          Daftar
        </Link>
      </div>
    </div>
  );
}
