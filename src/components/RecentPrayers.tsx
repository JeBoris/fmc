import Link from "next/link";

type Prayer = {
  id: string;
  title: string;
  content: string;
  isAnonymous: boolean;
  author: { name: string | null } | null;
  reactions: { type: string }[];
};

export function RecentPrayers({ prayers }: { prayers: Prayer[] }) {
  if (prayers.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-amber-200 bg-white/50 p-6 text-center text-sm text-amber-800/60">
        No prayer requests yet.
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {prayers.map((p) => (
        <li
          key={p.id}
          className="rounded-lg border border-amber-100 bg-white p-3 shadow-sm"
        >
          <p className="font-medium text-amber-950 line-clamp-1">{p.title}</p>
          <p className="mt-0.5 text-xs text-amber-700/70 line-clamp-2">
            {p.content}
          </p>
          <div className="mt-2 flex items-center justify-between text-xs text-amber-600/70">
            <span>
              {p.isAnonymous ? "Anonymous" : p.author?.name || "Member"}
            </span>
            <span>{p.reactions.length} praying</span>
          </div>
        </li>
      ))}
      <li>
        <Link
          href="/prayer-board"
          className="block rounded-lg border border-amber-200 bg-amber-50 py-2 text-center text-sm font-medium text-amber-800 hover:bg-amber-100"
        >
          Open Prayer Board
        </Link>
      </li>
    </ul>
  );
}
