import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    //TODO: or if (session.user.id !== prayer.authorId) { return NextResponse.json({ error: "Forbidden" }, { status: 403 }); }
    if (session.user.role !== "LEADER" && session.user.role !== "ADMIN" ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;

    const prayer = await prisma.prayerRequest.update({
      where: { id },
      data: { status: "ANSWERED" },
    });

    return NextResponse.json({ prayer });
  } catch (error) {
    console.error("Mark answered error:", error);
    return NextResponse.json(
      { error: "Failed to update prayer" },
      { status: 500 }
    );
  }
}
