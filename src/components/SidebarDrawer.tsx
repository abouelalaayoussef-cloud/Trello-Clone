/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useBoards } from "../context/BoardContext";
import { AVAILABLE_THEMES } from "../types";
import { 
  X, 
  Plus, 
  Trash2, 
  Layout, 
  ClipboardList, 
  Calendar,
  Layers
} from "lucide-react";

interface SidebarDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SidebarDrawer: React.FC<SidebarDrawerProps> = ({ isOpen, onClose }) => {
  const { boards, activeBoardId, addBoard, deleteBoard, switchBoard } = useBoards();
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [selectedTheme, setSelectedTheme] = useState(AVAILABLE_THEMES[0].value);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addBoard(newTitle.trim(), selectedTheme);
    setNewTitle("");
    setIsAdding(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.8 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-40"
            id="sidebar-backdrop"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className="fixed top-0 bottom-0 left-0 w-80 bg-slate-950/60 backdrop-blur-2xl text-slate-100 shadow-2xl flex flex-col z-50 border-r border-white/5"
            id="sidebar-panel"
          >
            {/* Header */}
            <div className="p-4 border-b border-white/5 flex items-center justify-between bg-slate-950/30">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-indigo-400" />
                <span className="font-bold text-lg tracking-tight text-white/95">My Workspaces</span>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition"
                id="close-sidebar-btn"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* List of Boards */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
              <div className="flex items-center justify-between text-xs font-bold text-white/40 uppercase tracking-wider ml-1">
                <span>Boards ({boards.length})</span>
                <button
                  onClick={() => setIsAdding(!isAdding)}
                  className="p-1 rounded hover:bg-white/5 text-indigo-400 hover:text-indigo-300 transition cursor-pointer"
                  title="Create New Board"
                  id="toggle-add-board"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Add Board Form Section */}
              <AnimatePresence>
                {isAdding && (
                  <motion.form
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    onSubmit={handleSubmit}
                    className="p-3.5 bg-white/[0.03] border border-white/5 rounded-xl space-y-3 overflow-hidden shadow-lg backdrop-blur-xl"
                  >
                    <div>
                      <label className="text-xs text-white/40 block mb-1 font-semibold">Board Title</label>
                      <input
                        type="text"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="e.g. Design Roadmap"
                        className="w-full bg-slate-950/50 border border-white/10 rounded-lg py-1.5 px-3 text-sm font-sans text-white placeholder-white/30 focus:outline-none focus:border-indigo-500/80 focus:bg-slate-950/70 focus:ring-1 focus:ring-indigo-500/20 transition"
                        id="new-board-title-input"
                        autoFocus
                      />
                    </div>

                    <div>
                      <label className="text-xs text-white/40 block mb-1.5 font-semibold">Background Gradient</label>
                      <div className="grid grid-cols-5 gap-1.5">
                        {AVAILABLE_THEMES.map((theme) => (
                          <button
                            key={theme.id}
                            type="button"
                            onClick={() => setSelectedTheme(theme.value)}
                            title={theme.name}
                            className={`h-7 rounded-lg bg-gradient-to-br ${theme.value} border-2 transition ${
                              selectedTheme === theme.value ? "border-indigo-500 scale-[1.05] shadow-[0_0_12px_rgba(99,102,241,0.4)]" : "border-transparent opacity-60 hover:opacity-100"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setIsAdding(false)}
                        className="px-2.5 py-1 text-xs text-white/40 hover:text-white rounded-lg hover:bg-white/5 transition"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-3.5 py-1 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg shadow-md transition cursor-pointer"
                      >
                        Create
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>

              <div className="space-y-2">
                {boards.map((board) => {
                  const isActive = board.id === activeBoardId;
                  const totalCards = board.lists.reduce((acc, list) => acc + list.cards.length, 0);

                  return (
                    <div
                      key={board.id}
                      className={`group flex items-center justify-between p-3 rounded-xl border cursor-pointer transition ${
                        isActive
                          ? "bg-indigo-650/10 border-indigo-500/50 text-white shadow-lg shadow-indigo-500/5 ring-1 ring-white/5"
                          : "bg-white/[0.02] border-white/5 hover:bg-white/[0.06] hover:border-white/10 text-white/70 hover:text-white"
                      }`}
                      onClick={() => {
                        switchBoard(board.id);
                        onClose();
                      }}
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className={`w-8 h-8 rounded bg-gradient-to-br ${board.color} shrink-0 shadow-md`} />
                        <div className="truncate text-left">
                          <div className="font-semibold text-sm truncate text-white">{board.title}</div>
                          <div className="text-xs text-white/40 flex items-center gap-2 mt-0.5">
                            <span className="flex items-center gap-0.5">
                              <Layout className="w-3.5 h-3.5 text-white/30" />
                              {board.lists.length} lists
                            </span>
                            <span>•</span>
                            <span className="flex items-center gap-0.5">
                              <ClipboardList className="w-3.5 h-3.5 text-white/30" />
                              {totalCards} cards
                            </span>
                          </div>
                        </div>
                      </div>

                      {boards.length > 1 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirm(`Are you sure you want to delete board "${board.title}"? This cannot be undone.`)) {
                              deleteBoard(board.id);
                            }
                          }}
                          className="opacity-0 group-hover:opacity-100 p-1.5 text-white/40 hover:text-red-400 hover:bg-white/5 rounded-lg transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer with helpful tips */}
            <div className="p-4 border-t border-white/5 bg-slate-950/55 text-white/50 text-xs backdrop-blur-md">
              <p className="font-bold text-indigo-400 mb-1">💡 Pro-Tip</p>
              <p className="leading-relaxed text-white/30">
                You can drag and drop checklists inside card details to track granular progress, and edit column titles directly by clicking them!
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
