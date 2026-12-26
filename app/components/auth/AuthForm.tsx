"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startSession, useSession, useSessionExpired } from "@/lib/session";
import { api, errorMessage } from "@/services/api";

const MIN_PASSWORD_LENGTH = 12;

const COPY = {
  login: {
    title: "Log in",
    submit: "Log in",
    pending: "Logging in…",
    switchText: "New here?",
    switchLink: "Create an account",
    switchHref: "/register",
  },
  register: {
    title: "Create your account",
    submit: "Create account",
    pending: "Creating account…",
    switchText: "Already have an account?",
    switchLink: "Log in",
    switchHref: "/login",
  },
};

const inputStyle =
  "w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const copy = COPY[mode];
  const isRegister = mode === "register";
  const router = useRouter();
  const session = useSession();
  const sessionExpired = useSessionExpired();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  // Runs after a successful sign-in, and for visitors who already have one.
  useEffect(() => {
    if (session) router.replace("/dashboard");
  }, [session, router]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setPending(true);

    try {
      const send = isRegister ? api.register : api.login;
      startSession(await send({ email, password }));
    } catch (err) {
      setError(errorMessage(err));
      setPending(false);
    }
  };

  return (
    <main className="mx-auto min-h-screen max-w-md px-4 pt-32 pb-16">
      <h1 className="mb-8 text-center text-3xl font-bold text-slate-900">
        {copy.title}
      </h1>

      {sessionExpired && !error && (
        <p
          role="status"
          className="mb-6 rounded-lg bg-amber-50 p-4 text-sm text-amber-900"
        >
          Your session has expired. Please log in again.
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputStyle}
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium">
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete={isRegister ? "new-password" : "current-password"}
            aria-describedby={isRegister ? "password-hint" : undefined}
            minLength={isRegister ? MIN_PASSWORD_LENGTH : undefined}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={inputStyle}
          />
          {isRegister && (
            <p id="password-hint" className="mt-1 text-sm text-slate-500">
              At least {MIN_PASSWORD_LENGTH} characters
            </p>
          )}
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition-colors hover:bg-blue-700 disabled:bg-slate-400"
        >
          {pending ? copy.pending : copy.submit}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        {copy.switchText}{" "}
        <Link
          href={copy.switchHref}
          className="font-medium text-blue-700 hover:underline"
        >
          {copy.switchLink}
        </Link>
      </p>
    </main>
  );
}
