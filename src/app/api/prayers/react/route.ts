import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  prayerId: z.string().cuid(),
  type: z.enum(["PRAYING", "AMEN", "HEART"]).default("PRAYING"),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const { prayerId, type } = parsed.data;

    const existing = await prisma.reaction.findUnique({
      where: {
        userId_prayerId_type: {
          userId: session.user.id,
          prayerId,
          type,
        },
      },
    });

    if (existing) {
      await prisma.reaction.delete({ where: { id: existing.id } });
    } else {
      await prisma.reaction.create({
        data: {
          userId: session.user.id,
          prayerId,
          type,
        },
      });
    }

    const reactions = await prisma.reaction.findMany({
      where: { prayerId },
      include: { user: { select: { id: true, name: true } } },
    });

    return NextResponse.json({ reactions });
  } catch (error) {
    console.error("React error:", error);
    return NextResponse.json(
      { error: "Failed to update reaction" },
      { status: 500 }
    );
  }
}
