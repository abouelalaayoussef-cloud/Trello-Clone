/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useBoards } from "../context/BoardContext";
import { Card, AVAILABLE_COVERS, ChecklistItem, Comment } from "../types";
import { 
  X, 
  AlignLeft, 
  CheckSquare, 
  Paperclip, 
  Trash2, 
  Plus, 
  Clock, 
  Tag, 
  MessageSquare,
  Sparkles,
  CalendarCheck,
  Users,
  Link,
  Copy,
  Check,
  FileText,
  Image,
  FileArchive,
  File,
  ExternalLink,
  RefreshCw,
  History,
  Loader2,
  AlertCircle
} from "lucide-react";

export const CardDetailModal: React.FC = () => {
  const {
    activeBoard,
    activeCardId,
    activeCardListId,
    setActiveCard,
    updateCard,
    deleteCard,
    workspaceMembers,
    workspaceLabels
  } = useBoards();

  // Find the selected card
  const list = activeBoard?.lists.find((l) => l.id === activeCardListId);
  const card = list?.cards.find((c) => c.id === activeCardId);

  // Local editor states
  const [titleInput, setTitleInput] = useState("");
  const [descInput, setDescInput] = useState("");
  const [newCheckItem, setNewCheckItem] = useState("");
  const [commentInput, setCommentInput] = useState("");

  // AI Checklist Planner states
  const [isChecklistLoading, setIsChecklistLoading] = useState(false);
  const [checklistAiError, setChecklistAiError] = useState<string | null>(null);

  const [attachmentUrl, setAttachmentUrl] = useState("");
  const [attachmentName, setAttachmentName] = useState("");
  const [isDragOverAttachment, setIsDragOverAttachment] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [copiedAttachmentId, setCopiedAttachmentId] = useState<string | null>(null);

  // Sync editors when card changes
  useEffect(() => {
    if (card) {
      setTitleInput(card.title);
      setDescInput(card.description || "");
    }
  }, [card?.id]);

  if (!card || !list) return null;

  // Header Title Change
  const handleTitleBlur = () => {
    if (titleInput.trim() && titleInput !== card.title) {
      updateCard(list.id, card.id, { title: titleInput.trim() });
    }
  };

  // Description Change
  const handleSaveDescription = () => {
    updateCard(list.id, card.id, { description: descInput.trim() });
  };

  // Copy attachment link to clipboard
  const handleCopyAttachment = (id: string, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedAttachmentId(id);
    setTimeout(() => {
      setCopiedAttachmentId(null);
    }, 2000);
  };

  // Add Link Attachment
  const handleAddLinkAttachment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!attachmentUrl.trim()) return;

    let finalName = attachmentName.trim();
    if (!finalName) {
      try {
        finalName = new URL(attachmentUrl).hostname || "Link Attachment";
      } catch {
        finalName = "Link Attachment";
      }
    }

    let finalType: "image" | "document" | "link" | "archive" | "other" = "link";
    const lowercaseUrl = attachmentUrl.toLowerCase();
    if (/\.(jpg|jpeg|png|gif|webp|svg)/.test(lowercaseUrl)) {
      finalType = "image";
    } else if (/\.(pdf|doc|docx|txt|xls|xlsx)/.test(lowercaseUrl)) {
      finalType = "document";
    } else if (/\.(zip|gzip|tar|rar|7z)/.test(lowercaseUrl)) {
      finalType = "archive";
    }

    const newAttachment = {
      id: `att-${Date.now()}`,
      name: finalName,
      url: attachmentUrl.trim(),
      type: finalType,
      createdAt: new Date().toISOString()
    };

    updateCard(list.id, card.id, {
      attachments: [...(card.attachments || []), newAttachment]
    });

    setAttachmentUrl("");
    setAttachmentName("");
  };

  // Delete Attachment
  const handleDeleteAttachment = (attId: string) => {
    const updated = (card.attachments || []).filter((a) => a.id !== attId);
    updateCard(list.id, card.id, { attachments: updated });
  };

  // Attachment Drag events
  const handleAttachmentDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOverAttachment(true);
  };

  const handleAttachmentDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOverAttachment(false);
  };

  const handleAttachmentDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOverAttachment(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      setUploadProgress(0);
      let progress = 0;
      const interval = setInterval(() => {
        progress += 20;
        setUploadProgress(progress);
        if (progress >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setUploadProgress(null);
            
            let finalType: "image" | "document" | "link" | "archive" | "other" = "other";
            const fileType = file.type;
            const fileName = file.name;
            const lowercaseName = fileName.toLowerCase();

            if (fileType.startsWith("image/") || /\.(jpg|jpeg|png|gif|webp|svg)$/.test(lowercaseName)) {
              finalType = "image";
            } else if (fileType.includes("pdf") || fileType.includes("word") || fileType.includes("document") || fileType.includes("text") || /\.(pdf|doc|docx|txt|xls|xlsx)$/.test(lowercaseName)) {
              finalType = "document";
            } else if (fileType.includes("zip") || fileType.includes("tar") || fileType.includes("compressed") || /\.(zip|gzip|tar|rar|7z)$/.test(lowercaseName)) {
              finalType = "archive";
            }

            const newAttachment = {
              id: `att-${Date.now()}`,
              name: fileName,
              url: finalType === "image" ? "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80" : "https://example.com/mock-file-download",
              type: finalType,
              createdAt: new Date().toISOString()
            };

            updateCard(list.id, card.id, {
              attachments: [...(card.attachments || []), newAttachment]
            });
          }, 300);
        }
      }, 70);
    }
  };

  // Label toggling
  const handleToggleLabel = (labelId: string) => {
    const isAlreadySelected = card.labels.includes(labelId);
    const updatedLabels = isAlreadySelected
      ? card.labels.filter((id) => id !== labelId)
      : [...card.labels, labelId];
    
    updateCard(list.id, card.id, { labels: updatedLabels });
  };

  // Member toggling
  const handleToggleMember = (memberId: string) => {
    const activeMembers = card.members || [];
    const isAlreadyAssigned = activeMembers.includes(memberId);
    const updatedMembers = isAlreadyAssigned
      ? activeMembers.filter((id) => id !== memberId)
      : [...activeMembers, memberId];
    
    updateCard(list.id, card.id, { members: updatedMembers });
  };

  // Due Date Change
  const handleDueDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const dateValue = e.target.value;
    updateCard(list.id, card.id, { dueDate: dateValue || undefined });
  };

  // Checklists Operations
  const handleAddCheckItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCheckItem.trim()) return;

    const newItem: ChecklistItem = {
      id: `chk-${Date.now()}`,
      title: newCheckItem.trim(),
      completed: false
    };

    updateCard(list.id, card.id, {
      checklist: [...card.checklist, newItem]
    });
    setNewCheckItem("");
  };

  const handleToggleCheckItem = (itemId: string) => {
    const updatedList = card.checklist.map((item) =>
      item.id === itemId ? { ...item, completed: !item.completed } : item
    );
    updateCard(list.id, card.id, { checklist: updatedList });
  };

  const handleDeleteCheckItem = (itemId: string) => {
    const updatedList = card.checklist.filter((item) => item.id !== itemId);
    updateCard(list.id, card.id, { checklist: updatedList });
  };

  // AI checklist smart generation
  const handleAIPlanChecklist = async () => {
    setIsChecklistLoading(true);
    setChecklistAiError(null);

    try {
      const response = await fetch("/api/copilot/card-checklist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cardTitle: card.title,
          cardDescription: card.description || descInput,
          existingChecklistCount: card.checklist.length
        })
      });

      if (!response.ok) {
        throw new Error("Unable to contact AI checklist Planner. Ensure your GEMINI_API_KEY is configured.");
      }

      const data = await response.json();
      if (!data.subtasks || !Array.isArray(data.subtasks)) {
        throw new Error("Invalid structure returned by Gemini checklist subdivider.");
      }

      const generatedItems: ChecklistItem[] = data.subtasks.map((task: string, idx: number) => ({
        id: `chk-ai-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 6)}`,
        title: task.trim(),
        completed: false
      }));

      // Append items to checklist
      updateCard(list.id, card.id, {
        checklist: [...card.checklist, ...generatedItems]
      });
    } catch (err: any) {
      console.error(err);
      setChecklistAiError(err?.message || "An expected network mismatch occurred.");
    } finally {
      setIsChecklistLoading(false);
    }
  };

  // Comments Operations
  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;

    const newComment: Comment = {
      id: `comment-${Date.now()}`,
      text: commentInput.trim(),
      createdAt: new Date().toISOString()
    };

    updateCard(list.id, card.id, {
      comments: [newComment, ...card.comments] // Add to top of stack
    });
    setCommentInput("");
  };

  const handleDeleteComment = (commentId: string) => {
    const updatedComments = card.comments.filter((c) => c.id !== commentId);
    updateCard(list.id, card.id, { comments: updatedComments });
  };

  // Checklist Statistics
  const totalCheckItems = card.checklist.length;
  const completedCheckItems = card.checklist.filter((c) => c.completed).length;
  const checklistPercentage = totalCheckItems > 0 ? Math.round((completedCheckItems / totalCheckItems) * 100) : 0;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
        {/* Modal Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.8 }}
          exit={{ opacity: 0 }}
          onClick={() => setActiveCard(null, null)}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-40"
          id="detail-backdrop"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 15 }}
          transition={{ type: "spring", damping: 25, stiffness: 280 }}
          className="detail-glass w-full max-w-3xl rounded-2xl shadow-2xl relative z-50 overflow-hidden flex flex-col max-h-[90vh] text-white"
          id="detail-card-panel"
        >
          {/* Cover Banner at top */}
          {card.cover && (
            <div className={`h-24 w-full bg-linear-to-br ${card.cover} border-b border-white/5 shrink-0 transition-all duration-300`} />
          )}

          <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
            {/* Main details content panel */}
            <div className="flex-1 p-6 overflow-y-auto space-y-6 scrollbar-thin">
            {/* Modal Header */}
            <div className="space-y-1">
              <input
                type="text"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                onBlur={handleTitleBlur}
                onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
                className="w-full text-xl font-extrabold font-sans bg-transparent border-b-2 border-transparent focus:border-indigo-500/80 text-white focus:bg-white/5 rounded-lg px-2.5 py-1 focus:outline-none focus:ring-0 leading-tight transition"
                id="detail-title-input"
              />
              <p className="text-xs text-white/40 font-sans tracking-wide ml-2.5">
                in list <span className="underline font-bold text-white/70">{list.title}</span>
              </p>
            </div>

            {/* Labels Active display */}
            {card.labels.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-white/40 uppercase tracking-widest mb-2 flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-indigo-400" />
                  Active Labels
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {card.labels.map((labelId) => {
                    const l = workspaceLabels.find((o) => o.id === labelId);
                    if (!l) return null;
                    return (
                      <span
                        key={labelId}
                        className="text-xs font-semibold px-3 py-1.5 rounded-xl text-white/80 bg-white/5 border border-white/5 cursor-pointer hover:bg-white/10 flex items-center gap-2 transition-all shadow-md select-none hover:border-white/15"
                        onClick={() => handleToggleLabel(labelId)}
                      >
                        <span className={`w-2.5 h-2.5 rounded-full ${l.color.split(" ")[0]}`} />
                        {l.name}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Description Section */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-white/90 font-bold text-sm">
                <AlignLeft className="w-4.5 h-4.5 text-indigo-400" />
                <h3>Description</h3>
              </div>
              <div className="space-y-2 pl-6">
                <textarea
                  value={descInput}
                  onChange={(e) => setDescInput(e.target.value)}
                  placeholder="Add a more detailed description about this task..."
                  rows={4}
                  className="w-full text-sm font-sans bg-slate-950/30 border border-white/10 rounded-xl p-3 text-white placeholder-white/30 focus:outline-none focus:border-indigo-500/80 focus:bg-slate-950/50 focus:ring-1 focus:ring-indigo-500/20 transition-all shadow-inner"
                />
                {descInput !== (card.description || "") && (
                  <button
                    onClick={handleSaveDescription}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-1.5 px-4 rounded-lg shadow-md mr-2 transition cursor-pointer"
                  >
                    Save Changes
                  </button>
                )}
              </div>
            </div>

            {/* Attachments Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-white/90 font-bold text-sm">
                <Paperclip className="w-4.5 h-4.5 text-indigo-400" />
                <h3>Attachments</h3>
              </div>

              <div className="pl-6 space-y-4">
                {/* File Drop Upload Zone / Mock Uploader */}
                <div
                  onDragOver={handleAttachmentDragOver}
                  onDragLeave={handleAttachmentDragLeave}
                  onDrop={handleAttachmentDrop}
                  className={`border-2 border-dashed rounded-xl p-5 text-center transition-all ${
                    isDragOverAttachment
                      ? "border-emerald-500 bg-emerald-500/10 text-emerald-300 scale-[1.01]"
                      : "border-white/10 hover:border-white/20 bg-slate-950/20 text-white/50"
                  }`}
                >
                  {uploadProgress !== null ? (
                    <div className="space-y-2">
                      <RefreshCw className="w-6 h-6 text-indigo-400 animate-spin mx-auto" />
                      <div className="text-xs font-mono font-bold text-indigo-300">
                        Uploading asset... {uploadProgress}%
                      </div>
                      <div className="relative w-full max-w-xs h-1.5 bg-white/5 rounded-full overflow-hidden mx-auto border border-white/5">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${uploadProgress}%` }}
                          className="absolute left-0 top-0 bottom-0 bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1 select-none">
                      <p className="text-xs font-semibold text-white/70">
                        {isDragOverAttachment ? "Drop file to attach!" : "Drag & drop file here to upload mock attachment"}
                      </p>
                      <p className="text-[10px] text-white/30 font-sans">
                        Supports images, PDFs, spreadsheets, Zip binders, or links
                      </p>
                    </div>
                  )}
                </div>

                {/* Attach Web Link / Paste URL Form */}
                <form onSubmit={handleAddLinkAttachment} className="flex flex-col sm:flex-row gap-2 items-end">
                  <div className="flex-1 w-full space-y-1 text-left">
                    <label className="text-[9px] uppercase tracking-wider text-white/30 font-bold ml-1">Paste Link URL</label>
                    <div className="relative">
                      <Link className="absolute left-3 top-2.5 w-3.5 h-3.5 text-white/30" />
                      <input
                        type="url"
                        value={attachmentUrl}
                        onChange={(e) => setAttachmentUrl(e.target.value)}
                        placeholder="https://example.com/asset.pdf"
                        className="w-full bg-white/5 border border-white/10 rounded-lg py-1.5 pl-9 pr-3 text-xs text-white placeholder-white/30 focus:outline-none focus:border-indigo-500/80 focus:bg-white/10 focus:ring-1 focus:ring-indigo-500/20 transition"
                      />
                    </div>
                  </div>
                  <div className="sm:w-44 w-full space-y-1 text-left">
                    <label className="text-[9px] uppercase tracking-wider text-white/30 font-bold ml-1">Label Name</label>
                    <input
                      type="text"
                      value={attachmentName}
                      onChange={(e) => setAttachmentName(e.target.value)}
                      placeholder="e.g. Design Sheet"
                      className="w-full bg-white/5 border border-white/10 rounded-lg py-1.5 px-3 text-xs text-white placeholder-white/30 focus:outline-none focus:border-indigo-500/80 focus:bg-white/10 focus:ring-1 focus:ring-indigo-500/20 transition"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={!attachmentUrl.trim()}
                    className="py-1.5 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-45 text-white rounded-lg text-xs font-bold transition cursor-pointer shrink-0 disabled:cursor-not-allowed uppercase"
                  >
                    Attach
                  </button>
                </form>

                {/* Attachment list container */}
                {card.attachments && card.attachments.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                    {card.attachments.map((att) => {
                      // Determine visual parameters based on type
                      let icon = <File className="w-5 h-5 text-slate-300" />;
                      let color = "bg-slate-500/10 border-slate-500/25 text-slate-300";
                      
                      if (att.type === "image") {
                        icon = <Image className="w-5 h-5 text-pink-300" />;
                        color = "bg-pink-500/10 border-pink-500/25 text-pink-300";
                      } else if (att.type === "document") {
                        icon = <FileText className="w-5 h-5 text-sky-300" />;
                        color = "bg-sky-500/10 border-sky-500/25 text-sky-300";
                      } else if (att.type === "archive") {
                        icon = <FileArchive className="w-5 h-5 text-amber-300" />;
                        color = "bg-amber-500/10 border-amber-500/25 text-amber-300";
                      } else if (att.type === "link") {
                        icon = <Link className="w-5 h-5 text-violet-300" />;
                        color = "bg-violet-500/10 border-violet-500/25 text-violet-300";
                      }

                      const isCopied = copiedAttachmentId === att.id;

                      return (
                        <div
                          key={att.id}
                          className="bg-white/3 p-3 rounded-xl border border-white/5 flex items-center justify-between gap-3 group/att relative transition duration-150 hover:bg-white/5 hover:border-white/10"
                        >
                          <div className="flex items-center gap-3 overflow-hidden flex-1 text-left">
                            <div className={`p-2.5 rounded-lg border flex items-center justify-center shrink-0 ${color}`}>
                              {icon}
                            </div>
                            <div className="truncate">
                              <div className="text-xs font-bold text-white/95 truncate font-sans leading-tight" title={att.name}>
                                {att.name}
                              </div>
                              <div className="text-[9px] text-white/40 truncate font-mono mt-0.5">
                                {new Date(att.createdAt).toLocaleDateString()}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {/* Copy Link URL */}
                            <button
                              type="button"
                              onClick={() => handleCopyAttachment(att.id, att.url)}
                              className="p-1.5 rounded-lg text-white/35 hover:text-white hover:bg-white/5 transition cursor-pointer"
                              title="Copy link to clipboard"
                            >
                              {isCopied ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5 text-indigo-400" />
                              )}
                            </button>

                            {/* Open Original link */}
                            <a
                              href={att.url}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1.5 rounded-lg text-white/35 hover:text-white hover:bg-white/5 transition flex items-center justify-center"
                              title="Open original"
                            >
                              <ExternalLink className="w-3.5 h-3.5 text-indigo-400" />
                            </a>

                            {/* Delete Attachment */}
                            <button
                              type="button"
                              onClick={() => handleDeleteAttachment(att.id)}
                              className="p-1.5 rounded-lg text-white/35 hover:text-red-400 hover:bg-white/5 transition cursor-pointer"
                              title="Remove attachment"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Checklists Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-white/90 font-bold text-sm">
                <div className="flex items-center gap-2">
                  <CheckSquare className="w-4.5 h-4.5 text-indigo-400" />
                  <h3>Checklist</h3>
                </div>
                {totalCheckItems > 0 && (
                  <span className="text-xs font-mono font-bold text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-xl backdrop-blur-sm shadow-sm animate-pulse">
                    {checklistPercentage}% Completed
                  </span>
                )}
              </div>

              <div className="pl-6 space-y-4">
                {/* Checklist Progress Bar */}
                {totalCheckItems > 0 && (
                  <div className="relative w-full h-2 bg-white/5 border border-white/5 rounded-full overflow-hidden shadow-inner">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${checklistPercentage}%` }}
                      className="absolute left-0 top-0 bottom-0 bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)] rounded-full"
                    />
                  </div>
                )}

                {/* Checklist items list */}
                <div className="space-y-2">
                  {card.checklist.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 p-1.5 rounded-lg hover:bg-white/5 transition group"
                    >
                      <div className="flex items-center gap-3 flex-1 overflow-hidden">
                        <input
                          type="checkbox"
                          checked={item.completed}
                          onChange={() => handleToggleCheckItem(item.id)}
                          className="w-4.5 h-4.5 rounded border-white/10 bg-white/5 text-indigo-650 focus:ring-indigo-500/20 cursor-pointer"
                        />
                        <span
                          className={`text-sm text-white/80 wrap-break-word flex-1 text-left ${
                            item.completed ? "line-through text-white/30" : ""
                          }`}
                        >
                          {item.title}
                        </span>
                      </div>
                      <button
                        onClick={() => handleDeleteCheckItem(item.id)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 text-white/30 hover:text-red-400 hover:bg-white/5 rounded-lg transition"
                        title="Delete checklist item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add new Checklist Item */}
                <form onSubmit={handleAddCheckItem} className="flex gap-2 items-center">
                  <input
                    type="text"
                    value={newCheckItem}
                    onChange={(e) => setNewCheckItem(e.target.value)}
                    placeholder="Add checklist item..."
                    className="flex-1 bg-white/5 border border-white/10 rounded-lg py-1.5 px-3 text-xs focus:outline-none focus:border-indigo-500/80 focus:bg-white/10 text-white placeholder-white/30 focus:ring-1 focus:ring-indigo-500/20 transition"
                  />
                  <button
                    type="submit"
                    className="p-1.5 px-3.5 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 hover:text-white rounded-lg font-semibold text-xs text-white/70 transition cursor-pointer"
                  >
                    Add
                  </button>
                </form>

                {/* AI subtask generator button */}
                <div className="pt-1.5 flex justify-end">
                  <button
                    type="button"
                    onClick={handleAIPlanChecklist}
                    disabled={isChecklistLoading}
                    className="flex items-center gap-1.5 p-1.5 px-3 bg-indigo-650/30 hover:bg-indigo-600/50 border border-indigo-500/20 hover:border-indigo-500/40 text-[10px] font-bold text-indigo-200 rounded-lg shadow-sm transition disabled:opacity-50 cursor-pointer"
                  >
                    {isChecklistLoading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-300 shrink-0" />
                        <span>Copilot analyzing subtasks...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-indigo-300 animate-pulse shrink-0" />
                        <span>✨ AI Checklist Generator</span>
                      </>
                    )}
                  </button>
                </div>
                {checklistAiError && (
                  <div className="bg-red-500/10 border border-red-500/20 px-3 py-2 rounded-xl text-[10px] text-red-400 flex items-center gap-2 mt-2 text-left font-sans leading-normal">
                    <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                    <span>{checklistAiError}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Comments log section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-white/90 font-bold text-sm">
                <MessageSquare className="w-4.5 h-4.5 text-indigo-400" />
                <h3>Activity & comments</h3>
              </div>

              {/* Add Comment input form */}
              <form onSubmit={handleAddComment} className="pl-6 space-y-2">
                <textarea
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Write an update comment..."
                  rows={2}
                  className="w-full text-sm bg-slate-950/30 border border-white/10 rounded-xl p-3 text-white placeholder-white/30 focus:outline-none focus:border-indigo-500/80 focus:bg-slate-950/50 focus:ring-1 focus:ring-indigo-500/20 transition shadow-inner font-sans"
                />
                {commentInput.trim() && (
                  <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-1.5 px-4 rounded-lg shadow-md transition"
                  >
                    Comment
                  </button>
                )}
              </form>

              {/* Comments list display */}
              <div className="pl-6 space-y-3.5 max-h-64 overflow-y-auto pr-1">
                {card.comments.map((comment) => (
                  <div key={comment.id} className="bg-white/3 p-3 rounded-xl shadow-lg border border-white/5 flex items-start gap-3 relative group">
                    <div className="w-7 h-7 rounded-full bg-linear-to-tr from-indigo-500/80 to-purple-600/80 border border-white/20 text-white font-bold text-[11px] flex items-center justify-center shrink-0 uppercase shadow-md">
                      u
                    </div>
                    <div className="flex-1 overflow-hidden leading-snug">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[12px] font-bold text-white/95">User</span>
                        <span className="text-[10px] font-mono text-white/30">
                          {new Date(comment.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-[12.5px] text-white/70 whitespace-pre-wrap wrap-break-word text-left font-sans mt-0.5">
                        {comment.text}
                      </p>
                    </div>
                    {/* Delete Comment button */}
                    <button
                      onClick={() => handleDeleteComment(comment.id)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 text-white/30 hover:text-red-400 hover:bg-white/5 rounded-lg transition absolute top-2 right-2 cursor-pointer"
                      title="Delete Comment"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                {card.comments.length === 0 && (
                  <p className="text-center py-4 text-xs text-white/30 italic">No activity comments recorded yet.</p>
                )}
              </div>
            </div>

            {/* Audit Logs Activities Feed */}
            <div className="space-y-4 pt-4 border-t border-white/5">
              <div className="flex items-center gap-2 text-white/90 font-bold text-sm">
                <History className="w-4.5 h-4.5 text-indigo-400" />
                <h3>Card Activity Log</h3>
              </div>
              
              <div className="pl-6 space-y-3 max-h-48 overflow-y-auto pr-1">
                {card.activities && card.activities.length > 0 ? (
                  card.activities.slice().reverse().map((act) => (
                    <div key={act.id} className="flex gap-2.5 text-xs text-white/60 leading-normal border-l-2 border-white/5 pl-3 py-0.5">
                      <div className="flex-1 text-left">
                        <span className="text-white/85 font-medium font-sans">{act.text}</span>
                        <div className="text-[10px] text-white/30 font-mono mt-0.5">
                          {new Date(act.createdAt).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-[11px] text-white/30 italic text-left py-2">Created card.</p>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar Actions Panel */}
          <div className="w-full md:w-56 bg-slate-950/30 backdrop-blur-lg p-6 border-t md:border-t-0 md:border-l border-white/5 flex flex-col gap-5 justify-between">
            <div className="space-y-5">
              {/* Close Button */}
              <div className="flex justify-end -mt-2 -mr-2">
                <button
                  onClick={() => setActiveCard(null, null)}
                  className="p-1.5 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition cursor-pointer"
                  id="close-detail-modal-x"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Action: Due Date Settings */}
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-2 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-indigo-400" />
                  Due Date
                </h4>
                <input
                  type="date"
                  value={card.dueDate || ""}
                  onChange={handleDueDateChange}
                  className="w-full bg-white/5 border border-white/10 hover:border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500/80 focus:bg-slate-900/80 font-sans cursor-pointer focus:ring-1 focus:ring-indigo-500/30 transition shadow-inner"
                />
              </div>

              {/* Action: Assign Members Settings */}
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-2 flex items-center gap-1 font-sans">
                  <Users className="w-3.5 h-3.5 text-indigo-400" />
                  Assign Members
                </h4>
                <div className="grid grid-cols-1 gap-1 max-h-36.25 overflow-y-auto scrollbar-thin rounded-lg bg-white/5 p-1.5 border border-white/5">
                  {workspaceMembers.map((member) => {
                    const isAssigned = card.members?.includes(member.id);
                    return (
                      <button
                        key={member.id}
                        type="button"
                        onClick={() => handleToggleMember(member.id)}
                        className={`w-full text-left p-1.5 rounded-md flex items-center justify-between text-[11px] font-medium transition cursor-pointer border ${
                          isAssigned
                            ? "bg-indigo-500/15 border-indigo-500/40 text-white"
                            : "bg-transparent border-transparent hover:bg-white/10 text-white/60 hover:text-white"
                        }`}
                        title={`${member.name} (${member.email})`}
                      >
                        <div className="flex items-center gap-2 overflow-hidden mr-1">
                          <div className={`w-5 h-5 rounded-full bg-linear-to-br ${member.avatarColor} text-white font-sans text-[8px] font-bold flex items-center justify-center shrink-0`}>
                            {member.initials}
                          </div>
                          <span className="truncate">{member.name}</span>
                        </div>
                        {isAssigned && (
                          <span className="text-[9px] bg-indigo-500 text-white px-1.5 py-0.5 rounded font-extrabold uppercase scale-90 grow-0">
                            Assigned
                          </span>
                        )}
                      </button>
                    );
                  })}
                  {workspaceMembers.length === 0 && (
                    <span className="text-[10px] text-white/30 italic p-1.5 text-center">No members found.</span>
                  )}
                </div>
              </div>

              {/* Action: Labels Settings (Tag selector list) */}
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-2 flex items-center gap-1 font-sans">
                  <Tag className="w-3.5 h-3.5 text-indigo-400" />
                  Labels
                </h4>
                <div className="space-y-1.5">
                  {workspaceLabels.map((l) => {
                    const isSelected = card.labels.includes(l.id);
                    return (
                      <button
                        key={l.id}
                        onClick={() => handleToggleLabel(l.id)}
                        className={`w-full text-left text-[11px] font-semibold p-2 rounded-lg flex items-center gap-2.5 transition border cursor-pointer ${
                          isSelected
                            ? "bg-indigo-500/10 border-indigo-500/50 text-white shadow-lg shadow-indigo-500/10 ring-1 ring-white/5"
                            : "bg-white/5 hover:bg-white/10 border-white/5 text-white/60 hover:text-white hover:border-white/10"
                        }`}
                      >
                        <span className={`w-3 h-3 rounded-sm ${l.color.split(" ")[0]}`} />
                        <span>{l.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action: Cover Card Banner selection */}
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-2 flex items-center gap-1 font-sans">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                  Card Cover
                </h4>
                <div className="grid grid-cols-4 gap-1.5">
                  {AVAILABLE_COVERS.map((c) => {
                    const isSelected = card.cover === c.value;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => updateCard(list.id, card.id, { cover: isSelected ? undefined : c.value })}
                        title={c.name}
                        className={`h-6 rounded bg-linear-to-br ${c.value} border transition ${
                          isSelected
                            ? "border-white scale-[1.08] shadow-[0_0_8px_rgba(255,255,255,0.4)]"
                            : "border-transparent opacity-60 hover:opacity-100 hover:scale-[1.05]"
                        } cursor-pointer`}
                      />
                    );
                  })}
                </div>
                {card.cover && (
                  <button
                    onClick={() => updateCard(list.id, card.id, { cover: undefined })}
                    className="w-full mt-2 text-center text-[10px] bg-white/5 hover:bg-white/10 text-white/60 hover:text-white py-1.5 rounded-lg transition border border-white/5 cursor-pointer font-bold"
                  >
                    Remove Cover
                  </button>
                )}
              </div>
            </div>

            {/* Critical actions section */}
            <div className="space-y-2 pt-4 border-t border-white/5">
              <button
                onClick={() => {
                  if (confirm("Are you sure you want to delete this card? This cannot be undone.")) {
                    deleteCard(list.id, card.id);
                  }
                }}
                className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-300 hover:text-red-200 border border-red-500/20 text-xs font-bold py-2 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Card</span>
              </button>
              <button
                onClick={() => setActiveCard(null, null)}
                className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 hover:text-white text-xs font-bold py-2 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <CalendarCheck className="w-3.5 h-3.5" />
                <span>Exit Details</span>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
      </div>
    </AnimatePresence>
  );
};
