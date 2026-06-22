/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useBoards } from "../context/BoardContext";
import { AVAILABLE_THEMES } from "../types";
import { 
  Search, 
  Menu, 
  Tag, 
  Eraser, 
  Palette, 
  Sparkles, 
  LayoutDashboard,
  Users,
  Settings,
  Plus,
  Trash2,
  Check,
  X
} from "lucide-react";

interface BoardHeaderProps {
  onOpenSidebar: () => void;
}

export const BoardHeader: React.FC<BoardHeaderProps> = ({ onOpenSidebar }) => {
  const {
    activeBoard,
    searchQuery,
    setSearchQuery,
    selectedLabels,
    toggleLabelFilter,
    clearLabelFilters,
    updateBoardTitle,
    workspaceMembers,
    selectedMembers,
    toggleMemberFilter,
    clearMemberFilters,
    workspaceLabels,
    addWorkspaceLabel,
    updateWorkspaceLabel,
    deleteWorkspaceLabel
  } = useBoards();

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [boardTitleInput, setBoardTitleInput] = useState(activeBoard?.title || "");

  // Custom label management local states
  const [isManagingLabels, setIsManagingLabels] = useState(false);
  const [newLabelName, setNewLabelName] = useState("");
  const [newLabelColor, setNewLabelColor] = useState("bg-purple-500 hover:bg-purple-600 text-white");
  const [editingLabelId, setEditingLabelId] = useState<string | null>(null);
  const [editingLabelName, setEditingLabelName] = useState("");
  const [editingLabelColor, setEditingLabelColor] = useState("");

  const LABEL_COLOR_OPTIONS = [
    { name: "Red", value: "bg-red-500 hover:bg-red-600 text-white" },
    { name: "Orange", value: "bg-orange-500 hover:bg-orange-600 text-white" },
    { name: "Yellow", value: "bg-yellow-500 hover:bg-yellow-600 text-black" },
    { name: "Green", value: "bg-green-500 hover:bg-green-600 text-white" },
    { name: "Blue", value: "bg-blue-500 hover:bg-blue-600 text-white" },
    { name: "Purple", value: "bg-purple-500 hover:bg-purple-600 text-white" },
    { name: "Pink", value: "bg-pink-500 hover:bg-pink-600 text-white" },
    { name: "Emerald", value: "bg-emerald-500 hover:bg-emerald-600 text-white" },
    { name: "Indigo", value: "bg-indigo-500 hover:bg-indigo-600 text-white" },
    { name: "Slate", value: "bg-slate-500 hover:bg-slate-600 text-white" }
  ];

  const handleCreateLabelSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabelName.trim()) return;
    addWorkspaceLabel(newLabelName.trim(), newLabelColor);
    setNewLabelName("");
  };

  const handleStartEditLabel = (id: string, name: string, color: string) => {
    setEditingLabelId(id);
    setEditingLabelName(name);
    setEditingLabelColor(color);
  };

  const handleSaveEditLabelSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLabelId || !editingLabelName.trim()) return;
    updateWorkspaceLabel(editingLabelId, editingLabelName.trim(), editingLabelColor);
    setEditingLabelId(null);
  };

  // Update editor state when active board swaps
  React.useEffect(() => {
    if (activeBoard) {
      setBoardTitleInput(activeBoard.title);
    }
  }, [activeBoard?.id]);

  if (!activeBoard) return null;

  const handleSaveBoardTitle = () => {
    if (boardTitleInput.trim() && boardTitleInput !== activeBoard.title) {
      updateBoardTitle(activeBoard.id, boardTitleInput.trim());
    }
    setIsEditingTitle(false);
  };

  return (
    <div
      className="bg-slate-950/45 backdrop-blur-xl border-b border-white/5 px-6 py-3 flex flex-col gap-4 md:flex-row md:items-center md:justify-between shadow-xl z-30 select-none font-sans text-white/90"
      id="board-header-section"
    >
      {/* Title & Drawer Trigger */}
      <div className="flex items-center gap-3">
        {/* Toggle Workspace Menu */}
        <button
          onClick={onOpenSidebar}
          className="p-2 px-3 -ml-1 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 hover:text-white border border-white/5 transition flex items-center gap-1.5 focus:outline-none cursor-pointer text-xs font-semibold backdrop-blur-sm"
          id="trigger-sidebar-menu"
          title="Browse board workspaces"
        >
          <Menu className="w-4 h-4 shrink-0 text-indigo-400" />
          <span className="hidden sm:inline">Boards list</span>
        </button>

        <span className="text-white/10">|</span>

        {/* Dynamic Title */}
        {isEditingTitle ? (
          <input
            type="text"
            value={boardTitleInput}
            onChange={(e) => setBoardTitleInput(e.target.value)}
            onBlur={handleSaveBoardTitle}
            onKeyDown={(e) => { if (e.key === "Enter") handleSaveBoardTitle(); }}
            className="text-lg font-bold text-white bg-slate-900 border border-indigo-500/80 rounded-md px-2 py-0.5 focus:outline-none max-w-50 md:max-w-xs focus:ring-1 focus:ring-indigo-500/30"
            autoFocus
          />
        ) : (
          <h2
            onClick={() => setIsEditingTitle(true)}
            className="text-lg font-extrabold text-white/95 hover:bg-white/5 px-2.5 py-1 rounded-lg cursor-pointer transition truncate tracking-tight text-left"
            title="Click to rename board"
          >
            {activeBoard.title}
          </h2>
        )}
      </div>

      {/* Center Search bar */}
      <div className="relative w-full max-w-xs shrink-0">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-white/40">
          <Search className="w-4 h-4" />
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search card content..."
          className="w-full pl-9 pr-4 py-1.5 text-xs bg-white/5 border border-white/10 rounded-full text-white placeholder-white/40 focus:outline-none focus:border-indigo-500/80 focus:bg-white/10 transition-colors font-sans"
        />
      </div>

      {/* Right Filters Display */}
      <div className="flex flex-wrap items-center gap-4">
        {/* Label Filters */}
        <div className="flex flex-wrap items-center gap-2 relative">
          <span className="text-xs text-white/40 font-bold tracking-wider uppercase flex items-center gap-1">
            <Tag className="w-3.5 h-3.5 text-indigo-400" />
            Labels
          </span>
          
          <button
            onClick={() => setIsManagingLabels(!isManagingLabels)}
            className={`p-1 rounded-lg border transition cursor-pointer ${
              isManagingLabels
                ? "bg-indigo-600 border-indigo-500 text-white"
                : "bg-white/5 border-white/10 text-white/40 hover:text-white"
            }`}
            title="Configure custom board labels"
          >
            <Settings className="w-3 h-3" />
          </button>

          {/* Manage Labels Flyout / Popover */}
          <AnimatePresence>
            {isManagingLabels && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute z-40 top-8 left-0 mt-2 w-72 bg-slate-900 border border-white/10 rounded-xl p-4 shadow-2xl space-y-4 text-left"
              >
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5 text-indigo-400" />
                    Customize Labels
                  </h4>
                  <button
                    onClick={() => {
                      setIsManagingLabels(false);
                      setEditingLabelId(null);
                    }}
                    className="text-white/40 hover:text-white p-1 rounded-md"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Create Label Form */}
                <form onSubmit={handleCreateLabelSubmit} className="space-y-2">
                  <div className="text-[10px] font-bold text-white/40 uppercase tracking-widest">New Label</div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={newLabelName}
                      onChange={(e) => setNewLabelName(e.target.value)}
                      placeholder="Label name (e.g. Design)"
                      className="flex-1 min-w-0 bg-white/5 border border-white/15 rounded-lg px-2.5 py-1 text-xs text-white placeholder-white/20 focus:outline-none focus:border-indigo-500/80 focus:bg-white/10 transition"
                    />
                    <button
                      type="submit"
                      className="bg-indigo-600 hover:bg-indigo-500 text-white px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  
                  {/* Color option grid */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {LABEL_COLOR_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setNewLabelColor(opt.value)}
                        className={`w-5 h-5 rounded-full transition-all flex items-center justify-center border hover:scale-[1.125] ${
                          opt.value.split(" ")[0]
                        } ${newLabelColor === opt.value ? "border-white scale-110" : "border-transparent"}`}
                        title={opt.name}
                      >
                        {newLabelColor === opt.value && <Check className="w-2.5 h-2.5 text-white" />}
                      </button>
                    ))}
                  </div>
                </form>

                {/* Active label list manager */}
                <div className="space-y-2 border-t border-white/5 pt-2 max-h-48 overflow-y-auto pr-1">
                  <div className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Saved Registry</div>
                  {workspaceLabels.map((l) => (
                    <div key={l.id} className="space-y-2 bg-white/3 border border-white/5 p-2 rounded-lg">
                      {editingLabelId === l.id ? (
                        <form onSubmit={handleSaveEditLabelSubmit} className="space-y-2">
                          <input
                            type="text"
                            required
                            value={editingLabelName}
                            onChange={(e) => setEditingLabelName(e.target.value)}
                            className="w-full bg-white/5 border border-white/15 rounded-lg px-2.5 py-1 text-xs text-white placeholder-white/20 focus:outline-none focus:border-indigo-500/80 focus:bg-white/10 transition"
                          />
                          <div className="flex items-center justify-between gap-1.5">
                            <div className="flex flex-wrap gap-1">
                              {LABEL_COLOR_OPTIONS.map((opt) => (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() => setEditingLabelColor(opt.value)}
                                  className={`w-4 h-4 rounded-full transition border hover:scale-[1.1] ${opt.value.split(" ")[0]} ${
                                    editingLabelColor === opt.value ? "border-white scale-110" : "border-transparent"
                                  }`}
                                />
                              ))}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="submit"
                                className="bg-indigo-600 hover:bg-indigo-500 hover:text-white text-white p-1 rounded-md transition cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingLabelId(null)}
                                className="bg-white/5 hover:bg-white/15 text-white/50 hover:text-white p-1 rounded-md transition cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </form>
                      ) : (
                        <div className="flex items-center justify-between gap-2 group/labeled">
                          <div className="flex items-center gap-2 overflow-hidden flex-1">
                            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${l.color.split(" ")[0]}`} />
                            <span className="text-xs font-semibold text-white/95 truncate font-sans">{l.name}</span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0 opacity-40 group-hover/labeled:opacity-100 transition-opacity">
                            <button
                              onClick={() => handleStartEditLabel(l.id, l.name, l.color)}
                              className="text-indigo-400 hover:text-indigo-300 p-1 rounded-md transition cursor-pointer hover:bg-white/5"
                              title="Rename or style"
                            >
                              <Settings className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Delete label "${l.name}"? It will be removed from all assigned cards.`)) {
                                  deleteWorkspaceLabel(l.id);
                                }
                              }}
                              className="text-red-400 hover:text-red-300 p-1 rounded-md transition cursor-pointer hover:bg-white/5"
                              title="Delete permanently"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-wrap gap-1 leading-none">
            {workspaceLabels.map((label) => {
              const isSelected = selectedLabels.includes(label.id);
              return (
                <button
                  key={label.id}
                  onClick={() => toggleLabelFilter(label.id)}
                  className={`text-[10px] sm:text-xs font-semibold px-2.5 py-1 rounded-lg transition flex items-center gap-1.5 cursor-pointer border ${
                    isSelected
                      ? "bg-indigo-600/85 text-slate-100 border-indigo-500/60 shadow-lg shadow-indigo-500/10 scale-102 ring-1 ring-white/10"
                      : "bg-white/5 hover:bg-white/10 text-white/60 border-white/10 hover:text-white"
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${label.color.split(" ")[0]}`} />
                  {label.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Member Filters */}
        {workspaceMembers.length > 0 && (
          <div className="flex items-center gap-2 border-t md:border-t-0 pt-2 md:pt-0 border-white/5">
            <span className="text-xs text-white/40 font-bold tracking-wider uppercase flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-indigo-400" />
              Members
            </span>
            <div className="flex flex-wrap gap-1.5">
              {workspaceMembers.map((member) => {
                const isSelected = selectedMembers.includes(member.id);
                return (
                  <button
                    key={member.id}
                    onClick={() => toggleMemberFilter(member.id)}
                    className={`w-6 h-6 rounded-full bg-linear-to-br ${member.avatarColor} text-white font-sans text-[9px] font-bold flex items-center justify-center transition border cursor-pointer hover:scale-110 relative ${
                      isSelected
                        ? "ring-2 ring-indigo-500 border-white scale-105"
                        : "border-transparent opacity-60 hover:opacity-100"
                    }`}
                    title={isSelected ? `Filtering by ${member.name} (Click to toggle)` : `Filter cards by ${member.name}`}
                  >
                    {member.initials}
                    {isSelected && (
                      <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-indigo-400 rounded-full border border-slate-950 animate-pulse" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Clear Filters Button */}
        {(selectedLabels.length > 0 || selectedMembers.length > 0) && (
          <button
            onClick={() => {
              clearLabelFilters();
              clearMemberFilters();
            }}
            className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-300 hover:text-red-200 transition flex items-center gap-1 cursor-pointer border border-dashed border-red-500/30"
            title="Clear all active board filters"
          >
            <Eraser className="w-3.5 h-3.5 text-red-400" />
            <span>Clear</span>
          </button>
        )}
      </div>
    </div>
  );
};
