import { PrismaClient } from "@prisma/client";
import "dotenv/config";

const db = new PrismaClient();

async function main() {
  try {
    // Clear existing data to avoid duplicates
    await db.card.deleteMany();
    await db.list.deleteMany();
    await db.board.deleteMany();

    // Create a fresh board
    const board = await db.board.create({
      data: {
        title: "My Trello Board",
        backgroundColor: "#2563eb",
        lists: {
          create: [
            {
              title: "To Do",
              order: 1,
              cards: {
                create: [
                  { title: "Buy Milk", order: 1 },
                  { title: "Walk the dog", order: 2 },
                  { title: "Code a Trello Clone", order: 3 },
                ],
              },
            },
            {
              title: "In Progress",
              order: 2,
              cards: {
                create: [
                  { title: "Learning Prisma", order: 1 },
                ],
              },
            },
            {
              title: "Done",
              order: 3,
            },
          ],
        },
      },
    });

    console.log("✅ Database seeded successfully!");
    console.log("Board created with ID:", board.id);
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  } finally {
    await db.$disconnect();
  }
}

main();