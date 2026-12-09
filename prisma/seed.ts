import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Leader123!", 12);

  const leader = await prisma.user.upsert({
    where: { email: "leader@fillmycup.local" },
    update: {},
    create: {
      email: "leader@fillmycup.local",
      name: "Community Leader",
      passwordHash,
      role: "LEADER",
    },
  });
  
  const memberHash = await bcrypt.hash("Member123!", 12);
  await prisma.user.upsert({
    where: { email: "member@fillmycup.local" },
    update: {},
    create: {
      email: "member@fillmycup.local",
      name: "Sample Member",
      passwordHash: memberHash,
      role: "MEMBER",
    },
  });

  const event = await prisma.event.create({
    data: {
      title: "Sunday Gathering & Potluck",
      description:
        "Join us for worship, fellowship, and a shared meal. Bring a dish if you can!",
      location: "Main Hall",
      startAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
      isPublished: true,
      leaderId: leader.id,
    },
  });

  await prisma.need.createMany({
    data: [
      {
        title: "Bring drinks for 6 people",
        description: "Water, juice, or soft drinks for the potluck.",
        quantity: 2,
        isApproved: true,
        eventId: event.id,
      },
      {
        title: "Help set up tables",
        description: "Arrive 45 minutes early to help arrange tables and chairs.",
        quantity: 3,
        isApproved: true,
        eventId: event.id,
      },
      {
        title: "Prayer team volunteers",
        description: "Be available after the gathering to pray with others.",
        quantity: 4,
        isApproved: true,
      },
    ],
  });

  await prisma.prayerRequest.createMany({
    data: [
      {
        title: "Healing for a family member",
        content:
          "Please pray for recovery and peace for someone close to me who is facing a difficult diagnosis.",
        isAnonymous: true,
        authorId: leader.id,
      },
      {
        title: "Guidance in a new season",
        content:
          "Asking for wisdom and clarity as I step into new responsibilities at work and home.",
        isAnonymous: false,
        authorId: leader.id,
      },
    ],
  });

  console.log("Seed complete.");
  console.log("Leader login: leader@fillmycup.local / Leader123!");
  console.log("Member login: member@fillmycup.local / Member123!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
