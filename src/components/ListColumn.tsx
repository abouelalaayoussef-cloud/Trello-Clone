/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from "react";
import { List } from "../types";
import { useBoards } from "../context/BoardContext";
import { CardItem } from "./CardItem";
import { Plus, X, GripVertical, Trash2 } from "lucide-react";

interface ListColumnProps {
  list: List;
  index: number;
}

export const ListColumn: React.FC<ListColumnProps> = ({ list, index }) => {
  const {
    activeBoardId,
    searchQuery,
    selectedLabels,
    updateListTitle,
    deleteList,
    addCard,
    moveCard,
    reorderLists
  } = useBoards();

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(list.title);
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState("");
  const [isDragOverColumn, setIsDragOverColumn] = useState(false);

  const titleRef = useRef<HTMLInputElement>(null);

  const handleSaveTitle = () => {
    if (titleInput.trim() && titleInput !== list.title) {
      updateListTitle(list.id, titleInput.trim());
    }
    setIsEditingTitle(false);
  };

  const handleAddCardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCardTitle.trim()) return;
    addCard(list.id, newCardTitle.trim());
    setNewCardTitle("");
    setIsAddingCard(false);
  };

  // Drag and Drop: Dragging List Column
  const handleListDragStart = (e: React.DragEvent) => {
    e.dataTransfer.effectAllowed = "move";
    const payload = {
      type: "list",
      sourceIndex: index
    };
    e.dataTransfer.setData("application/json", JSON.stringify(payload));
    
    // Smooth opacity feedback
    setTimeout(() => {
      const el = document.getElementById(list.id);
      if (el) el.classList.add("opacity-30");
    }, 0);
  };

  const handleListDragEnd = () => {
    const el = document.getElementById(list.id);
    if (el) el.classList.remove("opacity-30");
  };

  // Drag and Drop: Dragging Card Over Column & Drops
  const handleDragOverColumn = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setIsDragOverColumn(true);
  };

  const handleDragLeaveColumn = () => {
    setIsDragOverColumn(false);
  };

  const handleGeneralDrop = (e: React.DragEvent, targetCardIndex?: number) => {
    e.preventDefault();
    setIsDragOverColumn(false);

    try {
      const payloadStr = e.dataTransfer.getData("application/json");
      if (!payloadStr) return;

      const payload = JSON.parse(payloadStr);

      if (payload.type === "card") {
        const { cardId, sourceListId, sourceIndex } = payload;
        
        // Target index calculations
        // If targetCardIndex is provided, place it there. Else, place it at the end of the list!
        const targetIdx = targetCardIndex !== undefined ? targetCardIndex : list.cards.length;

        moveCard(cardId, sourceListId, list.id, targetIdx);
      } else if (payload.type === "list") {
        const { sourceIndex } = payload;
        if (sourceIndex !== index) {
          reorderLists(sourceIndex, index);
        }
      }
    } catch (err) {
      console.error("Error parsing drag-drop payload", err);
    }
  };

  // Search and Filter cards
  const filteredCards = list.cards.filter((card) => {
    const matchesSearch =
      card.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      card.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesLabels =
      selectedLabels.length === 0 ||
      selectedLabels.every((labelId) => card.labels.includes(labelId));

    return matchesSearch && matchesLabels;
  });

  return (
    <div
      id={list.id}
      onDragOver={handleDragOverColumn}
      onDragLeave={handleDragLeaveColumn}
      onDrop={(e) => handleGeneralDrop(e)}
      className={`w-72 shrink-0 bg-slate-950/45 backdrop-blur-xl rounded-xl flex flex-col max-h-[calc(100vh-180px)] shadow-2xl border border-white/5 transition-all duration-200 ${
        isDragOverColumn ? "ring-2 ring-indigo-500/50 bg-white/8 scale-[1.01] border-indigo-400/30" : ""
      }`}
    >
      {/* Header of Column */}
      <div
        draggable
        onDragStart={handleListDragStart}
        onDragEnd={handleListDragEnd}
        className="p-3 pb-2 flex items-center justify-between cursor-grab active:cursor-grabbing group select-none"
      >
        <div className="flex items-center gap-2 flex-1 mr-2 overflow-hidden">
          <GripVertical className="w-4 h-4 text-white/30 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
          
          {isEditingTitle ? (
            <input
              ref={titleRef}
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              onBlur={handleSaveTitle}
              onKeyDown={(e) => e.key === "Enter" && handleSaveTitle()}
              className="w-full bg-slate-900 border border-indigo-500/80 rounded mx-1 px-2 py-0.5 text-sm font-semibold text-white focus:outline-none focus:ring-1 focus:ring-indigo-500/30"
              autoFocus
            />
          ) : (
            <h3
              onClick={() => setIsEditingTitle(true)}
              className="font-bold text-[14px] text-white/90 tracking-wide truncate hover:bg-white/5 px-2.5 py-1 rounded-lg cursor-pointer transition flex-1 text-left"
            >
              {list.title}
            </h3>
          )}
        </div>

        <button
          onClick={() => {
            if (confirm(`Are you sure you want to delete the list "${list.title}"? This deletes all cards inside it.`)) {
              deleteList(list.id);
            }
          }}
          className="p-1.5 rounded-lg text-white/40 hover:text-red-400 hover:bg-white/5 transition cursor-pointer"
          title="Delete List"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Cards inside column */}
      <div className="flex-1 overflow-y-auto px-2.5 pb-1 space-y-2.5 scrollbar-thin">
        {filteredCards.map((card, cardIndex) => (
          <div
            key={card.id}
            onDragOver={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onDrop={(e) => handleGeneralDrop(e, cardIndex)}
            className="group/item transition"
          >
            {/* Visual insertion element between cards (highlight on drag over) */}
            <CardItem card={card} listId={list.id} index={cardIndex} />
          </div>
        ))}

        {filteredCards.length === 0 && (
          <div className="py-8 text-center text-xs text-white/30">
            {searchQuery || selectedLabels.length > 0 ? "No matched cards" : "Empty list"}
          </div>
        )}
      </div>

      {/* Column Footer: Card Input Form */}
      <div className="p-2">
        {isAddingCard ? (
          <form onSubmit={handleAddCardSubmit} className="bg-slate-900/60 p-2.5 rounded-xl border border-white/10 shadow-xl space-y-2 backdrop-blur-lg">
            <textarea
              value={newCardTitle}
              onChange={(e) => setNewCardTitle(e.target.value)}
              placeholder="Enter card title..."
              rows={2}
              className="w-full text-sm font-sans bg-white/5 border border-white/5 hover:bg-white/10 p-2 rounded-lg resize-none outline-none focus:border-indigo-500/50 focus:bg-slate-950/60 text-white placeholder-white/30 transition shadow-inner"
              id="new-card-title-area"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleAddCardSubmit(e);
                }
              }}
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-1.5 px-4 rounded-lg shadow-md cursor-pointer transition text-center"
              >
                Add card
              </button>
              <button
                type="button"
                onClick={() => setIsAddingCard(false)}
                className="p-1.5 rounded-lg hover:bg-white/5 text-white/50 hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setIsAddingCard(true)}
            className="w-full flex items-center justify-start gap-1.5 p-2 px-3 rounded-lg text-white/50 hover:bg-white/5 hover:text-white/80 text-left text-xs font-semibold tracking-wide transition cursor-pointer"
            id="add-card-placeholder"
          >
            <Plus className="w-4 h-4" />
            <span>Add a card</span>
          </button>
        )}
      </div>
    </div>
  );
};
