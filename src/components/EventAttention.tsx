"use client";

import { useState } from "react";
import { format } from "date-fns";

type EventData = {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  startAt: Date | string;
  endAt: Date | string | null;
  rsvps: { userId: string; status: string }[];
};

export function EventAttention({
  event,
  userId,
}: {
  event: EventData;
  userId?: string;
}) {
  const [status, setStatus] = useState(
    event.rsvps.find((r) => r.userId === userId)?.status || null
  );
  const [loading, setLoading] = useState(false);

  const yesCount = event.rsvps.filter((r) => r.status === "YES").length;

  async function handleRSVP(newStatus: string) {
    if (!userId) {
      window.location.href = "/login";
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId: event.id, status: newStatus }),
      });
      if (res.ok) {
        setStatus(newStatus);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-xl border border-amber-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold text-amber-950">{event.title}</h3>
          <p className="text-sm text-amber-800/80">
            {format(new Date(event.startAt), "EEEE, MMM d · h:mm a")}
            {event.location && ` · ${event.location}`}
          </p>
        </div>
        <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
          {yesCount} going
        </span>
      </div>

      {event.description && (
        <p className="mb-4 text-sm text-amber-900/70">{event.description}</p>
      )}

      <div className="flex flex-wrap gap-2">
        {(["YES", "MAYBE", "NO"] as const).map((s) => (
          <button
            key={s}
            disabled={loading}
            onClick={() => handleRSVP(s)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              status === s
                ? s === "YES"
                  ? "bg-green-600 text-white"
                  : s === "MAYBE"
                  ? "bg-amber-500 text-white"
                  : "bg-gray-500 text-white"
                : "bg-amber-100 text-amber-900 hover:bg-amber-200"
            }`}
          >
            {s === "YES" ? "I'm coming" : s === "MAYBE" ? "Maybe" : "Can't make it"}
          </button>
        ))}
      </div>
    </div>
  );
}
