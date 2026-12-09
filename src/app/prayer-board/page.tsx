import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PrayerBoard } from "@/components/PrayerBoard";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Prayer Board | Fill My Cup",
};

async function getPrayers(status: "ACTIVE" | "ANSWERED" = "ACTIVE") {
  try {
    return await prisma.prayerRequest.findMany({
      where: { status },
      orderBy: { createdAt: "desc" },
      include: {
        author: { select: { id: true, name: true } },
        reactions: {
          include: { user: { select: { id: true, name: true } } },
        },
      },
    });
  } catch (e) {
    console.error(e);
    return [];
  }
}

export default async function PrayerBoardPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const session = await getServerSession(authOptions);
  const params = await searchParams;
  const tab = params.tab === "praise" ? "ANSWERED" : "ACTIVE";

  const prayers = await getPrayers(tab);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-amber-950 sm:text-3xl">
          Prayer Board
        </h1>
        <p className="mt-1 text-amber-800/70">
          Share requests, lift each other up, and celebrate answered prayers.
        </p>
      </div>

{/* TODO: Change isLeader so the person who added the prayer can also answer it */}
      <PrayerBoard
        initialPrayers={prayers}
        initialTab={tab === "ANSWERED" ? "praise" : "prayer"}
        userId={session?.user?.id}
        isLeader={
          session?.user?.role === "LEADER" || session?.user?.role === "ADMIN"
        }
      />
    </div>
  );
}
