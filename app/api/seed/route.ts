import { db } from "../../lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    // 1. Clean up existing data
    await db.card.deleteMany();
    await db.list.deleteMany();
    await db.board.deleteMany();

    // 2. Create the seed data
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
                  { title: "Code Trello Clone", order: 3 },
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

    return NextResponse.json({ 
      success: true, 
      message: "Database seeded!", 
      boardId: board.id 
    });
  } catch (error) {
    console.error("Seed Error:", error);
    return NextResponse.json({ 
      success: false, 
      error: "Failed to seed database" 
    }, { status: 500 });
  }
}