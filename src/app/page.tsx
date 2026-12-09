import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { EventAttention } from "@/components/EventAttention";
import { NeedsList } from "@/components/NeedsList";
import { RecentPrayers } from "@/components/RecentPrayers";
import Link from "next/link";

export const dynamic = "force-dynamic";

async function getHomepageData() {
  try {
    const [upcomingEvent, needs, recentPrayers] = await Promise.all([
      prisma.event.findFirst({
        where: {
          isPublished: true,
          startAt: { gte: new Date() },
        },
        orderBy: { startAt: "asc" },
        include: {
          rsvps: true,
          needs: {
            where: { isApproved: true },
            include: { signups: true },
          },
        },
      }),
      prisma.need.findMany({
        where: { isApproved: true, eventId: null },
        include: { signups: true },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.prayerRequest.findMany({
        where: { status: "ACTIVE" },
        orderBy: { createdAt: "desc" },
        take: 4,
        include: {
          author: { select: { name: true } },
          reactions: true,
        },
      }),
    ]);

    return { upcomingEvent, needs, recentPrayers };
  } catch (error) {
    console.error("Homepage data error:", error);
    return { upcomingEvent: null, needs: [], recentPrayers: [] };
  }
}

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  const { upcomingEvent, needs, recentPrayers } = await getHomepageData();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Hero / Attention area */}
      <section className="mb-10">
        <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50 to-orange-50 p-6 shadow-sm sm:p-8">
          <h1 className="mb-2 text-2xl font-bold text-amber-950 sm:text-3xl">
            Welcome{session?.user?.name ? `, ${session.user.name}` : ""} ☕
          </h1>
          <p className="mb-6 max-w-2xl text-amber-900/80">
            This is the heart of our community. See what’s coming up, pitch in
            where needed, and keep each other covered in prayer.
          </p>

          {upcomingEvent ? (
            <EventAttention event={upcomingEvent} userId={session?.user?.id} />
          ) : (
            <div className="rounded-xl border border-dashed border-amber-300 bg-white/60 p-6 text-center text-amber-800/70">
              No upcoming event published yet. Leaders can add one soon.
            </div>
          )}
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Community Needs */}
        <section className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-amber-950">
              Community Needs
            </h2>
          </div>
          <NeedsList needs={needs} userId={session?.user?.id} />
        </section>

        {/* Recent Prayers preview */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-amber-950">
              Recent Prayers
            </h2>
            <Link
              href="/prayer-board"
              className="text-sm font-medium text-amber-700 hover:text-amber-900"
            >
              View board →
            </Link>
          </div>
          <RecentPrayers prayers={recentPrayers} />
        </section>
      </div>
    </div>
  );
}
