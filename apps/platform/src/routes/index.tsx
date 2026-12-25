import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@flowops/ui";
import { authClient } from "../lib/auth-client";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const { data: session, isPending } = authClient.useSession();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">flowOps platform</h1>
      {isPending ? (
        <p className="text-slate-400">Checking session...</p>
      ) : session?.user ? (
        <div className="space-y-3">
          <p className="text-slate-300">
            Signed in as <span className="font-medium">{session.user.name}</span> (
            {session.user.email})
          </p>
          <Button type="button" onClick={() => void authClient.signOut()}>
            Sign out
          </Button>
        </div>
      ) : (
        <div className="flex gap-3">
          <Link to="/signin" className="text-slate-100 underline">
            Sign in
          </Link>
          <Link to="/signup" className="text-slate-100 underline">
            Sign up
          </Link>
        </div>
      )}
    </div>
  );
}
