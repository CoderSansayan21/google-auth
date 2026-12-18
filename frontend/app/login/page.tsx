"use client";

import { useState } from "react";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/auth-context";
import { authenticateWithGoogle } from "../lib/api";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasGoogleClientId = Boolean(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID);

  async function handleSuccess(response: CredentialResponse) {
    if (!response.credential) {
      setError("Google did not return an ID token. Please try again.");
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const result = await authenticateWithGoogle(response.credential);
      login(result.user);
      router.push("/dashboard");
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Sign-in failed");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 py-12">
      <section className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl sm:p-10">
        <div className="mb-10 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-2xl font-bold text-white">
            G
          </div>
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">
            Welcome back
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
            Sign in to continue
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            Use your Google account to access the dashboard.
          </p>
        </div>

        {!hasGoogleClientId ? (
          <p className="rounded-xl bg-amber-50 p-4 text-center text-sm text-amber-800">
            Add NEXT_PUBLIC_GOOGLE_CLIENT_ID to .env.local before signing in.
          </p>
        ) : (
          <div className="flex min-h-12 justify-center">
            {isLoading ? (
              <p className="py-3 text-sm text-slate-500">Signing you in...</p>
            ) : (
              <GoogleLogin
                onSuccess={handleSuccess}
                onError={() => setError("Google sign-in was cancelled or failed.")}
              />
            )}
          </div>
        )}

        {error && (
          <p className="mt-5 rounded-xl bg-red-50 p-4 text-center text-sm text-red-700">
            {error}
          </p>
        )}

        <p className="mt-8 text-center text-xs leading-5 text-slate-400">
          Your profile is held in memory while the secure HTTP-only session cookie restores your
          session after a refresh.
        </p>
      </section>
    </main>
  );
}
