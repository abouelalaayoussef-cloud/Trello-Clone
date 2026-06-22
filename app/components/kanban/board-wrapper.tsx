"use client";

import dynamic from "next/dynamic";

// This is where we handle the "ssr: false" safely
const BoardContainer = dynamic(
  () => import("./board-container").then((mod) => mod.BoardContainer),
  { 
    ssr: false,
    loading: () => <div className="p-4 flex gap-x-4 h-full items-start">Loading Board...</div>
  }
);

export const BoardWrapper = () => {
  return <BoardContainer />;
};