/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Card } from "../types";
import { MessageSquare, CheckSquare, Calendar, Trash2, Paperclip } from "lucide-react";
import { useBoards } from "../context/BoardContext";

interface CardItemProps {
  card: Card;
  listId: string;
  index: number;
}

export const CardItem: React.FC<CardItemProps> = ({ card, listId, index }) => {
  const { setActiveCard, deleteCard, workspaceMembers, workspaceLabels } = useBoards();

  // Drag handles
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.effectAllowed = "move";
    const payload = {
      type: "card",
      cardId: card.id,
      sourceListId: listId,
      sourceIndex: index
    };
    e.dataTransfer.setData("application/json", JSON.stringify(payload));
    
    // Add opacity class when dragging
    setTimeout(() => {
      const el = document.getElementById(card.id);
      if (el) el.classList.add("opacity-40");
    }, 0);
  };

  const handleDragEnd = () => {
    const el = document.getElementById(card.id);
    if (el) el.classList.remove("opacity-40");
  };

  // Helper stats
  const totalChecklist = card.checklist.length;
  const completedChecklist = card.checklist.filter((c) => c.completed).length;
  const checklistProgress = totalChecklist > 0 ? Math.round((completedChecklist / totalChecklist) * 100) : 0;

  const isOverdue = card.dueDate ? new Date(card.dueDate) < new Date() && completedChecklist !== totalChecklist : false;

  return (
    <div
      id={card.id}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={() => setActiveCard(card.id, listId)}
      className="card-glass rounded-xl hover:border-indigo-500/40 active:cursor-grabbing hover:shadow-xl cursor-grab relative group/card flex flex-col select-none overflow-hidden transition"
    >
      {/* Cover Banner */}
      {card.cover && (
        <div className={`h-11 w-full bg-linear-to-br ${card.cover} border-b border-white/5 shrink-0`} />
      )}

      <div className="p-3 flex flex-col gap-2">
        {/* Labels */}
        {card.labels.length > 0 && (
          <div className="flex flex-wrap gap-1 leading-none">
            {card.labels.map((labelId) => {
              const l = workspaceLabels.find((o) => o.id === labelId);
              if (!l) return null;
              return (
                <span
                  key={labelId}
                  className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-md bg-white/5 border border-white/5 text-white/80 backdrop-blur-sm flex items-center"
                  style={{ fontSize: "9px" }}
                  title={l.name}
                >
                  <span className={`inline-block w-1.5 h-1.5 rounded-full align-middle mr-1.5 ${l.color.split(" ")[0]}`} />
                  {l.name}
                </span>
              );
            })}
          </div>
        )}

        {/* Title */}
        <h4 className="text-[13px] font-bold text-white/90 leading-tight tracking-wide wrap-break-word antialiased text-left">
          {card.title}
        </h4>

        {/* Description Preview (if any) */}
        {card.description && (
          <p className="text-[11px] text-white/40 font-sans line-clamp-2 leading-relaxed text-left">
            {card.description}
          </p>
        )}

        {/* Bottom info section */}
        <div className="flex items-center justify-between text-[11px] text-white/40 font-mono mt-1 pt-2 border-t border-white/5">
          <div className="flex items-center gap-2">
            {/* Due date */}
            {card.dueDate && (
              <div
                className={`flex items-center gap-1 px-1.5 py-0.5 rounded-lg border backdrop-blur-sm ${
                  isOverdue
                    ? "bg-red-500/10 text-red-300 border-red-500/20"
                    : "bg-white/5 text-white/70 border-white/5"
                }`}
                title={isOverdue ? "Overdue item!" : "Due date"}
              >
                <Calendar className="w-3 h-3 text-white/40" />
                <span>{card.dueDate.split("-").slice(1).join("/")}</span>
              </div>
            )}

            {/* Checklist progress */}
            {totalChecklist > 0 && (
              <div
                className={`flex items-center gap-1.5 px-2 py-0.5 rounded-lg border backdrop-blur-sm ${
                  checklistProgress === 100
                    ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/20"
                    : "bg-indigo-500/10 text-indigo-300 border-indigo-500/20"
                }`}
                title="Checklist completion progress"
              >
                <CheckSquare className="w-3 h-3 text-white/40" />
                <span>
                  {completedChecklist}/{totalChecklist}
                </span>
              </div>
            )}

            {/* Comments count */}
            {card.comments.length > 0 && (
              <div className="flex items-center gap-1 bg-white/5 px-2 py-0.5 rounded-lg border border-white/5" title="Discussion comments">
                <MessageSquare className="w-3 h-3 text-white/40" />
                <span>{card.comments.length}</span>
              </div>
            )}

            {/* Attachments preview count */}
            {card.attachments && card.attachments.length > 0 && (
              <div className="flex items-center gap-1 bg-white/5 px-2 py-0.5 rounded-lg border border-white/5" title="Card attachments">
                <Paperclip className="w-3 h-3 text-white/40" />
                <span>{card.attachments.length}</span>
              </div>
            )}
          </div>

          {/* Members & Delete Quick Trash Container */}
          <div className="flex items-center gap-1.5 ml-auto">
            {/* Assigned Member Avatars stacked */}
            {card.members && card.members.length > 0 && (
              <div className="flex -space-x-1.5 overflow-hidden">
                {card.members.map((memberId) => {
                  const member = workspaceMembers.find((m) => m.id === memberId);
                  if (!member) return null;
                  return (
                    <div
                      key={member.id}
                      title={`${member.name} (${member.email})`}
                      className={`w-5 h-5 rounded-full border border-slate-900 bg-linear-to-br ${member.avatarColor} text-white font-sans text-[8px] font-bold flex items-center justify-center cursor-default shadow-sm select-none shrink-0 transition-transform hover:scale-110 hover:z-10`}
                    >
                      {member.initials}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Delete Quick Trash (visible on card hover) */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (confirm("Are you sure you want to delete this card?")) {
                  deleteCard(listId, card.id);
                }
              }}
              className="opacity-0 group-hover/card:opacity-100 p-1.5 text-white/40 hover:text-red-400 rounded-lg hover:bg-white/5 transition-all cursor-pointer shrink-0"
              title="Delete Card"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
