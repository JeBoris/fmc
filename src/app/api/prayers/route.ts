import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const prayerSchema = z.object({
  title: z.string().min(3).max(120),
  content: z.string().min(10).max(2000),
  isAnonymous: z.boolean().optional().default(false),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = prayerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const prayer = await prisma.prayerRequest.create({
      data: {
        title: parsed.data.title,
        content: parsed.data.content,
        isAnonymous: parsed.data.isAnonymous,
        authorId: session.user.id,
      },
      include: {
        author: { select: { id: true, name: true } },
        reactions: true,
      },
    });

    return NextResponse.json({ prayer }, { status: 201 });
  } catch (error) {
    console.error("Create prayer error:", error);
    return NextResponse.json(
      { error: "Failed to create prayer request" },
      { status: 500 }
    );
  }
}
