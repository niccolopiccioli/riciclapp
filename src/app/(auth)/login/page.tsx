"use client";

import { Suspense, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Recycle,
  Loader2,
  ArrowLeft,
  Mail,
  Lock,
  User,
  TriangleAlert,
  ArrowRight,
} from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [privacyOk, setPrivacyOk] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (isRegister && !privacyOk) {
      setError("Per registrarti devi accettare Privacy Policy e Termini e Condizioni.");
      setLoading(false);
      return;
    }

    if (isRegister) {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Errore durante la registrazione");
        setLoading(false);
        return;
      }
    }

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setError("Credenziali non valide");
      setLoading(false);
      return;
    }

    // Redirect based on role (rispetta callbackUrl se esplicito)
    try {
      const sessionRes = await fetch("/api/auth/session");
      const session = await sessionRes.json();
      const requested = searchParams.get("callbackUrl");
      if (requested && requested.startsWith("/") && requested !== "/") {
        router.push(requested);
      } else if (session?.user?.ruolo === "ADMIN") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
    } catch {
      router.push(callbackUrl);
    }
    router.refresh();
  }

  return (
    <div className="r-auth__card">
      <div className="r-auth__bar" aria-hidden="true">
        <span className="r-dot r-dot--red" />
        <span className="r-dot r-dot--yellow" />
        <span className="r-dot r-dot--green" />
        <span className="r-auth__url">riciclapp.it{isRegister ? "/unisciti" : "/accedi"}</span>
      </div>

      <div className="r-auth__body">
        <div className="r-auth__head">
          <span className="r-brand__mark">
            <Recycle className="h-5 w-5" strokeWidth={2.2} />
          </span>
          <p className="r-graffiti r-graffiti--auth">
            {isRegister ? "Join the green side" : "Bentornato green"}
          </p>
          <h1 className="r-auth__title">
            {isRegister ? (
              <>
                Unisciti<span className="r-h1__accent">.</span>
              </>
            ) : (
              <>
                Accedi<span className="r-h1__accent">.</span>
              </>
            )}
          </h1>
          <p className="r-auth__sub">
            {isRegister
              ? "Calendario giusto, punti veri, quartiere più pulito. Gratis, per sempre."
              : "Il tuo bidone ti aspetta. First in line."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="r-auth__form">
          {isRegister && (
            <label className="r-field">
              <span className="r-field__label">Nome</span>
              <span className="r-field__wrap">
                <User className="r-field__icon" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="r-field__input"
                  placeholder="Mario Rossi"
                  autoComplete="name"
                  required
                />
              </span>
            </label>
          )}

          <label className="r-field">
            <span className="r-field__label">Email</span>
            <span className="r-field__wrap">
              <Mail className="r-field__icon" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="r-field__input"
                placeholder="mario@email.it"
                autoComplete="email"
                required
              />
            </span>
          </label>

          <label className="r-field">
            <span className="r-field__label">Password</span>
            <span className="r-field__wrap">
              <Lock className="r-field__icon" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="r-field__input"
                placeholder="••••••••"
                autoComplete={isRegister ? "new-password" : "current-password"}
                required
              />
            </span>
          </label>

          {error && (
            <p className="r-auth__error" role="alert">
              <TriangleAlert className="h-4 w-4" /> {error}
            </p>
          )}

          {isRegister && (
            <label className="r-auth__privacy">
              <input
                type="checkbox"
                checked={privacyOk}
                onChange={(e) => setPrivacyOk(e.target.checked)}
                className="r-auth__check"
              />
              <span>
                Ho letto e accetto la{" "}
                <a href="/privacy" target="_blank" rel="noreferrer">
                  Privacy Policy
                </a>{" "}
                e i{" "}
                <a href="/termini" target="_blank" rel="noreferrer">
                  Termini e Condizioni
                </a>
                .
              </span>
            </label>
          )}

          <button type="submit" disabled={loading} className="r-button r-auth__submit">
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                {isRegister ? "Registrati gratis" : "Accedi"}{" "}
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <div className="r-auth__divider">
          <span>oppure</span>
        </div>

        <button
          type="button"
          onClick={() => signIn("google", { callbackUrl })}
          className="r-button r-button--ghost r-auth__google"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
          Continua con Google
        </button>

        <p className="r-auth__switch">
          {isRegister ? "Hai già un account?" : "Non hai un account?"}{" "}
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
            }}
          >
            {isRegister ? "Accedi" : "Registrati"}
          </button>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="r-site r-auth">
      <div className="r-auth__glow" aria-hidden="true" />
      <div className="r-shell r-auth__wrap">
        <div className="r-auth__topbar">
          <Link href="/" className="r-auth__back">
            <ArrowLeft className="h-4 w-4" /> Torna alla home
          </Link>
          <span className="r-brand r-auth__brand">
            <span className="r-brand__mark">
              <Recycle className="h-4 w-4" strokeWidth={2.2} />
            </span>
            <span className="r-brand__name">Riciclapp</span>
          </span>
        </div>

        <Suspense
          fallback={
            <div className="r-auth__loading">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          }
        >
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
