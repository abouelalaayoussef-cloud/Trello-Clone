/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ChecklistItem {
  id: string;
  title: string;
  completed: boolean;
}

export interface Comment {
  id: string;
  text: string;
  createdAt: string;
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  type: "image" | "document" | "link" | "archive" | "other";
  createdAt: string;
}

export interface CardActivity {
  id: string;
  text: string;
  createdAt: string;
}

export interface Card {
  id: string;
  title: string;
  description: string;
  labels: string[]; // List of active label colors or IDs
  dueDate?: string;
  cover?: string; // Gradient class name
  members?: string[]; // List of WorkspaceMember IDs assigned to the card
  checklist: ChecklistItem[];
  comments: Comment[];
  attachments?: Attachment[];
  activities?: CardActivity[];
  createdAt: string;
}

export interface List {
  id: string;
  title: string;
  cards: Card[];
}

export interface Board {
  id: string;
  title: string;
  color: string; // Gradient class name
  lists: List[];
}

export interface LabelOption {
  id: string;
  color: string;
  name: string;
}

export const AVAILABLE_LABELS: LabelOption[] = [
  { id: "red", color: "bg-red-500 hover:bg-red-600 text-white", name: "Urgent" },
  { id: "orange", color: "bg-orange-500 hover:bg-orange-600 text-white", name: "In Review" },
  { id: "yellow", color: "bg-yellow-500 hover:bg-yellow-600 text-black", name: "Medium" },
  { id: "green", color: "bg-green-500 hover:bg-green-600 text-white", name: "Done" },
  { id: "blue", color: "bg-blue-500 hover:bg-blue-600 text-white", name: "Feature" },
  { id: "purple", color: "bg-purple-500 hover:bg-purple-600 text-white", name: "Research" }
];

export interface CoverOption {
  id: string;
  value: string;
  name: string;
}

export const AVAILABLE_COVERS: CoverOption[] = [
  { id: "red", value: "from-red-500/80 to-red-600/80", name: "Red Crimson" },
  { id: "orange", value: "from-orange-400/80 to-amber-500/80", name: "Sunset Gold" },
  { id: "yellow", value: "from-yellow-400/80 to-amber-400/80", name: "Bright Sun" },
  { id: "green", value: "from-emerald-400/80 to-teal-550/80", name: "Eco Green" },
  { id: "blue", value: "from-sky-400/80 to-indigo-600/80", name: "Clear Ocean" },
  { id: "purple", value: "from-purple-500/80 to-pink-600/80", name: "Ethereal Dream" },
  { id: "pink", value: "from-pink-400/80 to-rose-500/80", name: "Candy Pink" },
  { id: "slate", value: "from-slate-700/80 to-slate-900/80", name: "Deep Slate" }
];

export const AVAILABLE_THEMES = [
  { id: "blue", name: "Ocean Tide", value: "from-blue-600 to-indigo-700" },
  { id: "purple", name: "Stardust Purple", value: "from-purple-600 to-pink-700" },
  { id: "rose", name: "Sunset Crimson", value: "from-rose-500 to-orange-600" },
  { id: "emerald", name: "Forest Canopy", value: "from-emerald-500 to-teal-700" },
  { id: "dark", name: "Cosmic Midnight", value: "from-slate-800 to-slate-950" }
];

export interface WorkspaceMember {
  id: string;
  name: string;
  email: string;
  avatarColor: string; // Tailwind gradient or bg color
  initials: string;
}

export const DEFAULT_MEMBERS: WorkspaceMember[] = [
  { id: "mem-1", name: "Alex Rivera", email: "alex@example.com", initials: "AR", avatarColor: "from-pink-500 to-rose-600" },
  { id: "mem-2", name: "Sofia Chen", email: "sofia@example.com", initials: "SC", avatarColor: "from-teal-400 to-emerald-600" },
  { id: "mem-3", name: "Marcus Webb", email: "marcus@example.com", initials: "MW", avatarColor: "from-amber-400 to-orange-600" },
  { id: "mem-4", name: "Elena Rostova", email: "elena@example.com", initials: "ER", avatarColor: "from-blue-400 to-indigo-600" },
  { id: "mem-5", name: "Chloe Patel", email: "chloe@example.com", initials: "CP", avatarColor: "from-purple-500 to-fuchsia-600" }
];

