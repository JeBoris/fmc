"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";

type Reaction = {
  id: string;
  type: string;
  user: { id: string; name: string | null };
};

type Prayer = {
  id: string;
  title: string;
  content: string;
  status: string;
  isAnonymous: boolean;
  createdAt: Date | string;
  author: { id: string; name: string | null } | null;
  reactions: Reaction[];
};

export function PrayerBoard({
  initialPrayers,
  initialTab,
  userId,
  isLeader,
}: {
  initialPrayers: Prayer[];
  initialTab: "prayer" | "praise";
  userId?: string;
  isLeader?: boolean;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"prayer" | "praise">(initialTab);
  const [prayers, setPrayers] = useState(initialPrayers);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function switchTab(t: "prayer" | "praise") {
    setTab(t);
    router.push(t === "praise" ? "/prayer-board?tab=praise" : "/prayer-board");
  }

  async function submitPrayer(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) {
      router.push("/login");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/prayers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, isAnonymous }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to post");
      setPrayers((prev) => [data.prayer, ...prev]);
      setTitle("");
      setContent("");
      setIsAnonymous(false);
      setShowForm(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function react(prayerId: string, type: string = "PRAYING") {
    if (!userId) {
      router.push("/login");
      return;
    }
    try {
      const res = await fetch("/api/prayers/react", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prayerId, type }),
      });
      if (res.ok) {
        const data = await res.json();
        setPrayers((prev) =>
          prev.map((p) =>
            p.id === prayerId ? { ...p, reactions: data.reactions } : p
          )
        );
      }
    } catch (e) {
      console.error(e);
    }
  }

  async function markAnswered(prayerId: string) {
    try {
      const res = await fetch(`/api/prayers/${prayerId}/answer`, {
        method: "POST",
      });
      if (res.ok) {
        setPrayers((prev) => prev.filter((p) => p.id !== prayerId));
      }
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <div>
      {/* Tabs + New Request */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-lg border border-amber-200 bg-white p-1">
          <button
            onClick={() => switchTab("prayer")}
            className={`rounded-md px-4 py-1.5 text-sm font-medium ${
              tab === "prayer"
                ? "bg-amber-800 text-white"
                : "text-amber-800 hover:bg-amber-50"
            }`}
          >
            Prayer Requests
          </button>
          <button
            onClick={() => switchTab("praise")}
            className={`rounded-md px-4 py-1.5 text-sm font-medium ${
              tab === "praise"
                ? "bg-amber-800 text-white"
                : "text-amber-800 hover:bg-amber-50"
            }`}
          >
            Praise / Answered
          </button>
        </div>

        {tab === "prayer" && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="rounded-lg bg-amber-800 px-4 py-2 text-sm font-medium text-white hover:bg-amber-900"
          >
            {showForm ? "Cancel" : "+ New Prayer Request"}
          </button>
        )}
      </div>

      {/* Form */}
      {showForm && (
        <form
          onSubmit={submitPrayer}
          className="mb-8 rounded-xl border border-amber-200 bg-white p-5 shadow-sm"
        >
          {error && (
            <p className="mb-3 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}
          <div className="mb-3">
            <label className="mb-1 block text-sm font-medium text-amber-900">
              Title
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={120}
              className="w-full rounded-lg border border-amber-200 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
              placeholder="Short title for the request"
            />
          </div>
          <div className="mb-3">
            <label className="mb-1 block text-sm font-medium text-amber-900">
              Details
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              rows={4}
              className="w-full rounded-lg border border-amber-200 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
              placeholder="Share what you’d like the community to pray for…"
            />
          </div>
          <label className="mb-4 flex items-center gap-2 text-sm text-amber-800">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="rounded border-amber-300"
            />
            Post anonymously
          </label>
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-amber-800 px-5 py-2 text-sm font-medium text-white hover:bg-amber-900 disabled:opacity-50"
          >
            {loading ? "Posting…" : "Post Request"}
          </button>
        </form>
      )}

      {/* Corkboard */}
      <div className="corkboard min-h-[420px] p-6 sm:p-8">
        {prayers.length === 0 ? (
          <div className="flex h-64 items-center justify-center text-amber-900/50">
            {tab === "prayer"
              ? "No prayer requests yet. Be the first to share."
              : "No answered prayers marked yet."}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {prayers.map((prayer) => {
              const prayingCount = prayer.reactions.filter(
                (r) => r.type === "PRAYING"
              ).length;
              const hasReacted = prayer.reactions.some(
                (r) => r.user.id === userId && r.type === "PRAYING"
              );

              return (
                <article
                  key={prayer.id}
                  className="prayer-card relative rounded-sm p-4 pt-6"
                >
                  <div className="pushpin" aria-hidden />
                  <h3 className="mb-2 pr-2 text-base font-semibold text-amber-950">
                    {prayer.title}
                  </h3>
                  <p className="mb-3 text-sm leading-relaxed text-amber-900/80">
                    {prayer.content}
                  </p>
                  <div className="flex items-center justify-between text-xs text-amber-700/70">
                    <span>
                      {prayer.isAnonymous
                        ? "Anonymous"
                        : prayer.author?.name || "Member"}{" "}
                      ·{" "}
                      {formatDistanceToNow(new Date(prayer.createdAt), {
                        addSuffix: true,
                      })}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => react(prayer.id)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                        hasReacted
                          ? "bg-rose-100 text-rose-700"
                          : "bg-amber-100 text-amber-800 hover:bg-amber-200"
                      }`}
                    >
                      🙏 {prayingCount > 0 ? prayingCount : "Pray"}
                    </button>
                    {isLeader && tab === "prayer" && (
                      <button
                        onClick={() => markAnswered(prayer.id)}
                        className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800 hover:bg-green-200"
                      >
                        Mark Answered
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
