"use client"; //defines this page as client(as opposed to server)

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();//connecting
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const [email, setEmail] = useState("");//variable email
  const [password, setPassword] = useState("");//variable password
  const [error, setError] = useState("");//variable/flag error
  const [loading, setLoading] = useState(false);//loading flag

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();//prevent default reloading?
    setLoading(true);
    setError("");

    const result = await signIn("credentials", {//sign in hangled by Auth.js
      email,
      password,
      redirect: false,
    });

    if (result?.error) {//error handling
      setError("Invalid email or password");
      setLoading(false);
      return;
    }

    router.push(callbackUrl);//redirect withoug reloading entire page
    router.refresh();
  }

  return (
    // center of the screen
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12">
      {/* centered box */}
      <div className="rounded-2xl border border-amber-200 bg-white p-8 shadow-sm">
        <h1 className="mb-2 text-2xl font-bold text-amber-950">Welcome back</h1>
        <p className="mb-6 text-sm text-amber-800/70">
          Sign in to RSVP, pray, and help meet needs.
        </p>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-amber-900">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border border-amber-200 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-amber-900">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-lg border border-amber-200 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-amber-800 py-2.5 text-sm font-medium text-white hover:bg-amber-900 disabled:opacity-50"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-amber-800/70">
          New here?{" "}
          <Link href="/register" className="font-medium text-amber-900 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
