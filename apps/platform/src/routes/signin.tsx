import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Button } from "@flowops/ui";
import { authClient } from "../lib/auth-client";
import { AuthLayout } from "../modules/auth/components/auth-layout";
import { EmailField } from "../modules/auth/components/email-field";
import { PasswordField } from "../modules/auth/components/password-field";

export const Route = createFileRoute("/signin")({
  component: SignIn,
});

function SignIn() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setPending(true);

    const { error } = await authClient.signIn.email({ email, password });

    setPending(false);

    if (error) {
      setError(error.message ?? "Gagal masuk. Coba lagi.");
      return;
    }

    await navigate({ to: "/orders/new" });
  }

  return (
    <AuthLayout
      title="Masuk dengan email"
      subtitle="Masuk untuk mencatat dan memproses orderan."
      footer={
        <>
          Belum punya akun?{" "}
          <Link to="/signup" className="font-medium text-slate-900 underline underline-offset-4">
            Daftar
          </Link>
        </>
      }
    >
      <form className="space-y-4" onSubmit={onSubmit}>
        <div className="space-y-1.5">
          <label htmlFor="email" className="sr-only">
            Email
          </label>
          <EmailField
            id="email"
            name="email"
            autoComplete="email"
            placeholder="Email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="password" className="sr-only">
            Kata sandi
          </label>
          <PasswordField
            id="password"
            name="password"
            autoComplete="current-password"
            placeholder="Kata sandi"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>

        {error ? (
          <p
            role="alert"
            className="rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-600"
          >
            {error}
          </p>
        ) : null}

        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Memproses..." : "Masuk"}
        </Button>
      </form>
    </AuthLayout>
  );
}
