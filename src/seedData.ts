/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Board } from "./types";

export const SEED_BOARDS: Board[] = [
  {
    id: "welcome-board",
    title: "Project Workspace 📋",
    color: "from-blue-600 to-indigo-700",
    lists: [
      {
        id: "list-todo",
        title: "To Do 📝",
        cards: [
          {
            id: "card-welcome",
            title: "Welcome to Trello Clone! 👋",
            description: "Click on this card to explore its details! You can set descriptions, customize color-coded labels, add multiple checklist items, and write activity comments below.",
            labels: ["blue", "purple"],
            cover: "from-sky-400/80 to-indigo-600/80",
            dueDate: "2026-06-30",
            checklist: [
              { id: "chk-1", title: "Read the overview guide", completed: true },
              { id: "chk-2", title: "Drag this card into the 'In Progress' column", completed: false },
              { id: "chk-3", title: "Create a new board in the dashboard", completed: false },
              { id: "chk-4", title: "Add some checklist items here!", completed: false }
            ],
            comments: [
              { id: "comm-1", text: "Wow, this looks exactly like Trello!", createdAt: "2026-06-12T08:00:00.000Z" },
              { id: "comm-2", text: "Drag-and-drop behaves beautifully and responsively.", createdAt: "2026-06-12T08:01:00.000Z" }
            ],
            createdAt: "2026-06-12T08:00:00.000Z"
          },
          {
            id: "card-setup",
            title: "Setup Project Workspace Guidelines",
            description: "Go over the environment guidelines and ensure all tools are ready.",
            labels: ["red"],
            checklist: [],
            comments: [],
            createdAt: "2026-06-12T07:30:00.000Z"
          }
        ]
      },
      {
        id: "list-inprogress",
        title: "In Progress ⚙️",
        cards: [
          {
            id: "card-kanban",
            title: "Trello Clone Layout Design",
            description: "Design the board view, side navigation drawer, custom columns, and click actions for card descriptions and comment boards.",
            labels: ["orange"],
            cover: "from-purple-500/80 to-pink-600/80",
            dueDate: "2026-06-25",
            checklist: [
              { id: "chk-p1", title: "Implement smooth canvas drag reordering", completed: true },
              { id: "chk-p2", title: "Style detail dialogs with custom colors", completed: true },
              { id: "chk-p3", title: "Add search filtering by label selection", completed: false }
            ],
            comments: [],
            createdAt: "2026-06-11T12:00:00.000Z"
          }
        ]
      },
      {
        id: "list-ready",
        title: "Completed 🎉",
        cards: [
          {
            id: "card-init",
            title: "Initialize React Vite App",
            description: "Initialized project environment successfully using React 19 and Tailwind v4.",
            labels: ["green"],
            checklist: [
              { id: "chk-i1", title: "Install boilerplate dependencies", completed: true },
              { id: "chk-i2", title: "Bootstrap typescript schema configurations", completed: true }
            ],
            comments: [
              { id: "comm-i1", text: "Vite dev server initialized perfectly on port 3000.", createdAt: "2026-06-11T09:00:00.000Z" }
            ],
            createdAt: "2026-06-11T08:30:00.000Z"
          }
        ]
      }
    ]
  },
  {
    id: "personal-board",
    title: "Personal Errands 🏠",
    color: "from-purple-600 to-pink-700",
    lists: [
      {
        id: "list-errand-todo",
        title: "Daily Tasks",
        cards: [
          {
            id: "card-groceries",
            title: "Weekly Grocery Run",
            description: "Remember to visit the local market to buy organic vegetables and whole wheat grain.",
            labels: ["yellow"],
            checklist: [
              { id: "chk-g1", title: "Fresh Spinach", completed: false },
              { id: "chk-g2", title: "Almond milk & Eggs", completed: true },
              { id: "chk-g3", title: "Avocados", completed: false }
            ],
            comments: [],
            createdAt: "2026-06-12T06:00:00.000Z"
          }
        ]
      }
    ]
  }
];
