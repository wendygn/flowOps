import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Button, Input } from "@flowops/ui";
import { authClient } from "../lib/auth-client";
import { AuthLayout } from "../modules/auth/components/auth-layout";
import { EmailField } from "../modules/auth/components/email-field";
import { PasswordField } from "../modules/auth/components/password-field";

export const Route = createFileRoute("/signup")({
  component: SignUp,
});

function SignUp() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setPending(true);

    const { error } = await authClient.signUp.email({ name, email, password });

    setPending(false);

    if (error) {
      setError(error.message ?? "Gagal mendaftar. Coba lagi.");
      return;
    }

    await navigate({ to: "/orders/new" });
  }

  return (
    <AuthLayout
      title="Buat akun baru"
      subtitle="Daftar untuk mulai memakai flowOps."
      footer={
        <>
          Sudah punya akun?{" "}
          <Link to="/signin" className="font-medium text-slate-900 underline underline-offset-4">
            Masuk
          </Link>
        </>
      }
    >
      <form className="space-y-4" onSubmit={onSubmit}>
        <div className="space-y-1.5">
          <label htmlFor="name" className="sr-only">
            Nama lengkap
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
              </svg>
            </span>
            <Input
              id="name"
              name="name"
              autoComplete="name"
              placeholder="Nama lengkap"
              className="pl-11"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
        </div>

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
            autoComplete="new-password"
            placeholder="Kata sandi (8+ karakter)"
            required
            minLength={8}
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
          {pending ? "Membuat akun..." : "Daftar"}
        </Button>
      </form>
    </AuthLayout>
  );
}
