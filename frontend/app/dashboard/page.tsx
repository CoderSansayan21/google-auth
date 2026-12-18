"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/auth-context";
import { logoutFromApi } from "../lib/api";

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoading: authLoading, refreshSession, logout } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) {
      return;
    }

    let isActive = true;

    async function loadProfile() {
      try {
        await refreshSession();
        if (isActive) {
          setError(null);
        }
      } catch (caughtError) {
        if (isActive) {
          setError(caughtError instanceof Error ? caughtError.message : "Could not load profile");
          logout();
          router.replace("/login");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      isActive = false;
    };
  }, [authLoading, logout, refreshSession, router]);

  async function handleLogout() {
    try {
      await logoutFromApi();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Could not log out");
      return;
    }

    logout();
    router.replace("/login");
  }

  if (authLoading || isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Loading your session...
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Redirecting to sign in...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 px-6 py-10 text-slate-900">
      <div className="mx-auto max-w-4xl">
        <header className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">Dashboard</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">Your account</h1>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400"
          >
            Log out
          </button>
        </header>

        <section className="mt-10 rounded-3xl bg-white p-8 shadow-sm sm:p-10">
          {isLoading ? (
            <p className="text-slate-500">Loading your profile...</p>
          ) : error ? (
            <div>
              <p className="text-red-700">{error}</p>
              <button
                type="button"
                onClick={() => router.replace("/login")}
                className="mt-5 rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white"
              >
                Return to sign in
              </button>
            </div>
          ) : user ? (
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              {user.picture ? (
                <img
                  src={user.picture}
                  alt={`${user.name}'s profile`}
                  className="h-24 w-24 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-100 text-3xl font-semibold text-blue-700">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <h2 className="text-2xl font-semibold">{user.name || "Google user"}</h2>
                <p className="mt-2 text-slate-500">{user.email}</p>
                <p className="mt-5 text-sm text-emerald-700">You are signed in.</p>
              </div>
            </div>
          ) : null}
        </section>
      </div>
    </main>
  );
}
