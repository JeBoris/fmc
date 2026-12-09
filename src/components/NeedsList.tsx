"use client";

import { useState } from "react";

type Need = {
  id: string;
  title: string;
  description: string | null;
  quantity: number;
  signups: { userId: string; quantity: number }[];
};

export function NeedsList({
  needs,
  userId,
}: {
  needs: Need[];
  userId?: string;
}) {
  const [localNeeds, setLocalNeeds] = useState(needs);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  async function signUp(needId: string) {
    if (!userId) {
      window.location.href = "/login";
      return;
    }
    setLoadingId(needId);
    try {
      const res = await fetch("/api/needs/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ needId, quantity: 1 }),
      });
      if (res.ok) {
        setLocalNeeds((prev) =>
          prev.map((n) =>
            n.id === needId
              ? {
                  ...n,
                  signups: [...n.signups, { userId, quantity: 1 }],
                }
              : n
          )
        );
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingId(null);
    }
  }

  if (localNeeds.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-amber-200 bg-white/50 p-8 text-center text-amber-800/60">
        No open needs right now. Check back soon!
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {localNeeds.map((need) => {
        const filled = need.signups.reduce((sum, s) => sum + s.quantity, 0);
        const remaining = Math.max(0, need.quantity - filled);
        const alreadySigned = need.signups.some((s) => s.userId === userId);

        return (
          <li
            key={need.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-100 bg-white p-4 shadow-sm"
          >
            <div>
              <p className="font-medium text-amber-950">{need.title}</p>
              {need.description && (
                <p className="text-sm text-amber-800/70">{need.description}</p>
              )}
              <p className="mt-1 text-xs text-amber-700/60">
                {filled} of {need.quantity} signed up
                {remaining > 0 && ` · ${remaining} still needed`}
              </p>
            </div>
            {remaining > 0 && !alreadySigned ? (
              <button
                disabled={loadingId === need.id}
                onClick={() => signUp(need.id)}
                className="rounded-lg bg-amber-800 px-4 py-2 text-sm font-medium text-white hover:bg-amber-900 disabled:opacity-50"
              >
                {loadingId === need.id ? "…" : "I can help"}
              </button>
            ) : alreadySigned ? (
              <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800">
                You’re signed up
              </span>
            ) : (
              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                Filled
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
