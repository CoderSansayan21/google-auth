import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 py-12 text-white">
      <div className="max-w-xl text-center">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-blue-300">
          Google OAuth
        </p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          A simple, secure sign-in flow.
        </h1>
        <p className="mt-6 text-lg leading-8 text-slate-300">
          Sign in with Google to access your authenticated dashboard.
        </p>
        <Link
          href="/login"
          className="mt-10 inline-flex rounded-full bg-blue-500 px-6 py-3 font-semibold text-white transition hover:bg-blue-400"
        >
          Go to sign in
        </Link>
      </div>
    </main>
  );
}
