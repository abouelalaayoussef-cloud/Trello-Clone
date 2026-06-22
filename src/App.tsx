/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect } from "react";
import { BoardProvider, useBoards } from "./context/BoardContext";
import { BoardHeader } from "./components/BoardHeader";
import { ListColumn } from "./components/ListColumn";
import { SidebarDrawer } from "./components/SidebarDrawer";
import { CardDetailModal } from "./components/CardDetailModal";
import { AICopilotDrawer } from "./components/AICopilotDrawer";
import { AVAILABLE_THEMES } from "./types";
import { 
  Trello, 
  HelpCircle, 
  Palette, 
  Plus, 
  X, 
  CheckCircle2, 
  Layers, 
  Sparkles,
  Github
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

function BoardWorkspace() {
  const { 
    activeBoard, 
    addList, 
    updateCard, 
    updateBoardTitle 
  } = useBoards();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [isAddingList, setIsAddingList] = useState(false);
  const [newListTitle, setNewListTitle] = useState("");
  const [showThemePicker, setShowThemePicker] = useState(false);

  const handleCreateList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListTitle.trim()) return;
    addList(newListTitle.trim());
    setNewListTitle("");
    setIsAddingList(false);
  };

  if (!activeBoard) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-500 font-sans gap-2 bg-slate-50">
        <Trello className="w-10 h-10 animate-pulse text-indigo-500" />
        <p className="font-semibold text-sm">Loading Project Board...</p>
      </div>
    );
  }

  // Quick theme change
  const handleUpdateTheme = (themeValue: string) => {
    // We update the active board property color!
    activeBoard.color = themeValue;
    // Trigger State update by rewriting the title or triggering standard hook mutation
    updateBoardTitle(activeBoard.id, activeBoard.title);
    setShowThemePicker(false);
  };

  return (
    <div className="h-full flex flex-col overflow-hidden bg-slate-950">
      {/* 1. Main Global Header (Frosted Dark Glass) */}
      <header className="bg-slate-950/65 backdrop-blur-xl border-b border-white/5 text-white px-6 h-14 flex items-center justify-between shrink-0 select-none font-sans z-40 shadow-md">
        <div className="flex items-center gap-2.5">
          {/* Logo container */}
          <div className="bg-linear-to-tr from-indigo-500 to-purple-600 p-1.5 rounded-lg shadow-lg shadow-indigo-500/20 shrink-0">
            <Trello className="w-5 h-5 text-white" />
          </div>
          <span className="font-extrabold text-base tracking-tight text-white flex items-center gap-1.5">
            Trello Clone
            <span className="text-[9px] bg-white/10 text-indigo-200 border border-white/10 px-1.5 py-0.5 rounded-full uppercase tracking-widest font-mono font-bold">
              v2.0
            </span>
          </span>
        </div>

        {/* Quick controls panel */}
        <div className="flex items-center gap-3">
          {/* AI Copilot Button */}
          <button
            onClick={() => setIsCopilotOpen(true)}
            className="p-1.5 px-3 rounded-lg text-white bg-indigo-600/95 hover:bg-indigo-600 border border-indigo-500/20 hover:border-indigo-500/40 transition flex items-center gap-1.5 cursor-pointer text-xs font-bold shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 max-[390px]:px-2.5"
            title="Open AI Smart Planner and Board Coach"
            id="ai-copilot-btn"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-200 animate-pulse" />
            <span>AI Copilot</span>
          </button>

          <span className="text-white/10">|</span>

          {/* Palette button */}
          <div className="relative">
            <button
              onClick={() => setShowThemePicker(!showThemePicker)}
              className="p-1.5 px-3 rounded-lg text-white/80 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 transition flex items-center gap-1.5 cursor-pointer text-xs font-semibold backdrop-blur-md"
              title="Change board background theme"
              id="theme-picker-btn"
            >
              <Palette className="w-4 h-4 text-indigo-400" />
              <span>Theme</span>
            </button>

            {/* Float-down Theme Picker */}
            <AnimatePresence>
              {showThemePicker && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowThemePicker(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 bg-slate-900/90 border border-white/15 text-white p-3 rounded-xl shadow-2xl space-y-2.5 w-60 z-50 text-[13px] backdrop-blur-2xl"
                  >
                    <div className="font-bold text-slate-200 pb-1.5 border-b border-white/5 text-left tracking-wide">
                      Select Workspace Background
                    </div>
                    <div className="grid grid-cols-1 gap-1.5">
                      {AVAILABLE_THEMES.map((theme) => (
                        <button
                          key={theme.id}
                          onClick={() => handleUpdateTheme(theme.value)}
                          className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 text-slate-300 hover:text-white text-left transition w-full border border-transparent hover:border-white/5"
                        >
                          <div className={`w-8 h-8 rounded bg-linear-to-br ${theme.value} shrink-0 shadow-md`} />
                          <span className="font-medium truncate">{theme.name}</span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          <span className="text-white/10">|</span>

          {/* Tutorial badge */}
          <div className="hidden md:flex items-center gap-1.5 bg-white/5 text-indigo-300 px-3 py-1 rounded-full text-xs font-semibold border border-white/10 backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 animate-pulse text-indigo-400" />
            <span>Drag lists & cards freely!</span>
          </div>
        </div>
      </header>

      {/* 2. Board Specific Header */}
      <BoardHeader onOpenSidebar={() => setIsSidebarOpen(true)} />

      {/* 3. Main lists scrolling canvas with mesh radial overlays */}
      <div 
        className={`flex-1 bg-linear-to-br ${activeBoard.color} p-6 overflow-x-auto overflow-y-hidden flex items-start gap-4 transition-all duration-300 scrollbar-thin relative z-10`}
        id="board-canvas"
      >
        {/* Iridescent mesh & shade overlays */}
        <div className="absolute inset-0 bg-slate-950/20 backdrop-brightness-[0.85] pointer-events-none z-0" />
        <div className="absolute inset-0 bg-linear-to-b from-transparent via-slate-950/30 to-slate-950/80 pointer-events-none z-0" />
        <div className="absolute inset-0 bg-[radial-gradient(at_top_left,rgba(255,255,255,0.08),transparent_45%)] pointer-events-none z-0" />
        <div className="absolute inset-0 bg-[radial-gradient(at_bottom_right,rgba(99,102,241,0.06),transparent_55%)] pointer-events-none z-0" />

        {/* Render lists inside the active board */}
        {activeBoard.lists.map((list, index) => (
          <div key={list.id} className="relative z-10 h-full">
            <ListColumn list={list} index={index} />
          </div>
        ))}

        {/* 4. Add Another List Button / Form */}
        <div className="w-72 shrink-0 select-none relative z-10">
          {isAddingList ? (
            <form 
              onSubmit={handleCreateList}
              className="glass p-3.5 rounded-xl shadow-2xl border border-white/10 space-y-2.5 text-left backdrop-blur-2xl"
            >
              <input
                type="text"
                value={newListTitle}
                onChange={(e) => setNewListTitle(e.target.value)}
                placeholder="Enter list title..."
                className="w-full bg-white/5 border border-white/10 rounded-lg py-1.5 px-3 text-sm font-sans tracking-wide text-white placeholder-white/40 focus:outline-none focus:border-indigo-500/80 focus:bg-white/10 transition focus:ring-1 focus:ring-indigo-500/30"
                id="new-list-title-input"
                autoFocus
              />
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-1.5 px-4 rounded-lg shadow-md transition cursor-pointer"
                >
                  Add list
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddingList(false)}
                  className="p-1 px-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white text-xs font-semibold transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setIsAddingList(true)}
              className="w-full h-11 rounded-xl bg-white/5 hover:bg-white/10 hover:scale-[1.01] border border-white/10 text-white font-semibold text-[13px] transition-all flex items-center gap-2 px-4 shadow-lg backdrop-blur-md cursor-pointer text-left"
              id="open-new-list-form"
            >
              <Plus className="w-4 h-4 shrink-0 text-white" />
              <span>Add another list</span>
            </button>
          )}
        </div>
      </div>

      {/* Side drawer workspace trigger */}
      <SidebarDrawer isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* AI Workspace Copilot drawer */}
      <AICopilotDrawer isOpen={isCopilotOpen} onClose={() => setIsCopilotOpen(false)} />

      {/* Modal overlays */}
      <CardDetailModal />
    </div>
  );
}

export default function App() {
  return (
    <BoardProvider>
      <BoardWorkspace />
    </BoardProvider>
  );
}
