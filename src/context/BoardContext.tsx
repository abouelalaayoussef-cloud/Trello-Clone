/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from "react";
import { Board, List, Card, ChecklistItem, Comment, WorkspaceMember, DEFAULT_MEMBERS, LabelOption, AVAILABLE_LABELS } from "../types";
import { SEED_BOARDS } from "../seedData";
import { isSupabaseConfigured, fetchWorkspaceFromSupabase, saveWorkspaceToSupabase } from "../lib/supabase";

interface BoardContextType {
  boards: Board[];
  activeBoardId: string;
  activeBoard: Board | undefined;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedLabels: string[];
  toggleLabelFilter: (labelId: string) => void;
  clearLabelFilters: () => void;
  selectedMembers: string[];
  toggleMemberFilter: (memberId: string) => void;
  clearMemberFilters: () => void;
  activeCardId: string | null;
  activeCardListId: string | null;
  setActiveCard: (cardId: string | null, listId: string | null) => void;
  
  // Supabase Sync States
  isSupabaseConfigured: boolean;
  supabaseStatus: "none" | "unconnected" | "checking" | "synced" | "syncing" | "error";
  supabaseError: string | null;
  isRealtimeSync: boolean;
  setIsRealtimeSync: (value: boolean) => void;
  pushWorkspaceToSupabase: () => Promise<void>;
  pullWorkspaceFromSupabase: () => Promise<void>;

  // Workspace Members list
  workspaceMembers: WorkspaceMember[];
  addWorkspaceMember: (name: string, email: string) => void;
  deleteWorkspaceMember: (id: string) => void;

  // Custom Label utilities
  workspaceLabels: LabelOption[];
  addWorkspaceLabel: (name: string, color: string) => void;
  updateWorkspaceLabel: (id: string, name: string, color: string) => void;
  deleteWorkspaceLabel: (id: string) => void;
  
  // Board utilities
  addBoard: (title: string, color: string) => void;
  deleteBoard: (id: string) => void;
  updateBoardTitle: (id: string, title: string) => void;
  switchBoard: (id: string) => void;
  
  // List utilities
  addList: (title: string) => void;
  deleteList: (listId: string) => void;
  updateListTitle: (listId: string, title: string) => void;
  reorderLists: (sourceIndex: number, targetIndex: number) => void;
  
  // Card utilities
  addCard: (listId: string, title: string) => void;
  deleteCard: (listId: string, cardId: string) => void;
  updateCard: (listId: string, cardId: string, data: Partial<Card>) => void;
  moveCard: (cardId: string, sourceListId: string, targetListId: string, targetIndex: number) => void;

  // AI Planner utilities
  importBoardStructure: (aiLists: any[], replace: boolean) => void;
}

const BoardContext = createContext<BoardContextType | undefined>(undefined);

export const BoardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [boards, setBoards] = useState<Board[]>(() => {
    const local = localStorage.getItem("trello_clone_boards");
    if (local) {
      try {
        return JSON.parse(local);
      } catch (e) {
        console.error("Failed to parse local storage trello boards", e);
      }
    }
    return SEED_BOARDS;
  });

  const [activeBoardId, setActiveBoardId] = useState<string>(() => {
    const localActive = localStorage.getItem("trello_clone_active_id");
    if (localActive && boards.some((b) => b.id === localActive)) {
      return localActive;
    }
    return boards[0]?.id || "welcome-board";
  });

  const [workspaceMembers, setWorkspaceMembers] = useState<WorkspaceMember[]>(() => {
    const local = localStorage.getItem("trello_clone_members");
    if (local) {
      try {
        return JSON.parse(local);
      } catch (e) {
        console.error("Failed to parse local storage trello members", e);
      }
    }
    return DEFAULT_MEMBERS;
  });

  const [workspaceLabels, setWorkspaceLabels] = useState<LabelOption[]>(() => {
    const local = localStorage.getItem("trello_clone_labels");
    if (local) {
      try {
        return JSON.parse(local);
      } catch (e) {
        console.error("Failed to parse local storage trello labels", e);
      }
    }
    return AVAILABLE_LABELS;
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [activeCardListId, setActiveCardListId] = useState<string | null>(null);

  // Supabase states
  const [supabaseStatus, setSupabaseStatus] = useState<
    "none" | "unconnected" | "checking" | "synced" | "syncing" | "error"
  >(isSupabaseConfigured ? "checking" : "none");
  const [supabaseError, setSupabaseError] = useState<string | null>(null);
  const [isRealtimeSync, setIsRealtimeSync] = useState<boolean>(() => {
    const local = localStorage.getItem("trello_supabase_realtime_sync");
    return local === "false" ? false : true;
  });
  const [isInitialLoad, setIsInitialLoad] = useState<boolean>(true);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem("trello_clone_boards", JSON.stringify(boards));
  }, [boards]);

  useEffect(() => {
    localStorage.setItem("trello_clone_active_id", activeBoardId);
  }, [activeBoardId]);

  useEffect(() => {
    localStorage.setItem("trello_clone_members", JSON.stringify(workspaceMembers));
  }, [workspaceMembers]);

  useEffect(() => {
    localStorage.setItem("trello_clone_labels", JSON.stringify(workspaceLabels));
  }, [workspaceLabels]);

  useEffect(() => {
    localStorage.setItem("trello_supabase_realtime_sync", String(isRealtimeSync));
  }, [isRealtimeSync]);

  // Initial Pull from Supabase
  useEffect(() => {
    if (isSupabaseConfigured) {
      const initialPullFromSupabase = async () => {
        try {
          setSupabaseStatus("checking");
          const data = await fetchWorkspaceFromSupabase();
          if (data) {
            if (data.boards_json && data.boards_json.length > 0) {
              setBoards(data.boards_json);
              const currentActiveExists = data.boards_json.some((b: any) => b.id === activeBoardId);
              if (!currentActiveExists) {
                setActiveBoardId(data.boards_json[0].id);
              }
            }
            if (data.members_json) {
              if (Array.isArray(data.members_json)) {
                setWorkspaceMembers(data.members_json);
              } else {
                if (data.members_json.members) {
                  setWorkspaceMembers(data.members_json.members);
                }
                if (data.members_json.labels) {
                  setWorkspaceLabels(data.members_json.labels);
                }
              }
            }
            setSupabaseStatus("synced");
            setSupabaseError(null);
          } else {
            // Row is empty in Supabase, let's push existing boards/members to bootstrap
            await saveWorkspaceToSupabase({
              boards_json: boards,
              members_json: {
                members: workspaceMembers,
                labels: workspaceLabels
              }
            });
            setSupabaseStatus("synced");
          }
        } catch (err: any) {
          setSupabaseStatus("error");
          setSupabaseError(err?.message || "Failed initial connection check");
        } finally {
          setIsInitialLoad(false);
        }
      };
      initialPullFromSupabase();
    } else {
      setIsInitialLoad(false);
    }
  }, []);

  // Auto-push debounce to Supabase
  useEffect(() => {
    if (!isSupabaseConfigured || !isRealtimeSync || isInitialLoad) return;

    // We do not save while checking on start
    if (supabaseStatus === "checking") return;

    const delayDebounceFn = setTimeout(async () => {
      setSupabaseStatus("syncing");
      try {
        await saveWorkspaceToSupabase({
          boards_json: boards,
          members_json: {
            members: workspaceMembers,
            labels: workspaceLabels
          }
        });
        setSupabaseStatus("synced");
        setSupabaseError(null);
      } catch (err: any) {
        setSupabaseStatus("error");
        setSupabaseError(err?.message || "Failed to auto-sync");
      }
    }, 1500); // 1.5s debounce prevents excessive writes during typing/drags

    return () => clearTimeout(delayDebounceFn);
  }, [boards, workspaceMembers, workspaceLabels, isRealtimeSync, isInitialLoad]);

  // Manual Push to Supabase
  const pushWorkspaceToSupabase = async () => {
    if (!isSupabaseConfigured) return;
    setSupabaseStatus("syncing");
    try {
      await saveWorkspaceToSupabase({
        boards_json: boards,
        members_json: {
          members: workspaceMembers,
          labels: workspaceLabels
        }
      });
      setSupabaseStatus("synced");
      setSupabaseError(null);
    } catch (err: any) {
      setSupabaseStatus("error");
      setSupabaseError(err?.message || "Failed manual push to Supabase");
    }
  };

  // Manual Pull from Supabase
  const pullWorkspaceFromSupabase = async () => {
    if (!isSupabaseConfigured) return;
    setSupabaseStatus("checking");
    try {
      const data = await fetchWorkspaceFromSupabase();
      if (data) {
        if (data.boards_json && data.boards_json.length > 0) {
          setBoards(data.boards_json);
          const currentActiveExists = data.boards_json.some((b: any) => b.id === activeBoardId);
          if (!currentActiveExists) {
            setActiveBoardId(data.boards_json[0].id);
          }
        }
        if (data.members_json) {
          if (Array.isArray(data.members_json)) {
            setWorkspaceMembers(data.members_json);
          } else {
            if (data.members_json.members) {
              setWorkspaceMembers(data.members_json.members);
            }
            if (data.members_json.labels) {
              setWorkspaceLabels(data.members_json.labels);
            }
          }
        }
        setSupabaseStatus("synced");
        setSupabaseError(null);
      } else {
        // Nothing exists yet, boot it
        await pushWorkspaceToSupabase();
      }
    } catch (err: any) {
      setSupabaseStatus("error");
      setSupabaseError(err?.message || "Failed manual pull from Supabase");
    }
  };

  const activeBoard = boards.find((b) => b.id === activeBoardId);

  // Filter handlers
  const toggleMemberFilter = (memberId: string) => {
    setSelectedMembers((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]
    );
  };

  const clearMemberFilters = () => {
    setSelectedMembers([]);
  };

  const addWorkspaceMember = (name: string, email: string) => {
    const initials = name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2) || "M";

    const gradients = [
      "from-pink-500 to-rose-600",
      "from-teal-400 to-emerald-600",
      "from-amber-400 to-orange-600",
      "from-blue-400 to-indigo-600",
      "from-purple-500 to-fuchsia-600",
      "from-cyan-400 to-blue-600",
      "from-red-400 to-red-600",
      "from-violet-400 to-purple-600"
    ];
    const randomGradient = gradients[Math.floor(Math.random() * gradients.length)];

    const newMember: WorkspaceMember = {
      id: `mem-${Date.now()}`,
      name,
      email,
      initials,
      avatarColor: randomGradient
    };

    setWorkspaceMembers((prev) => [...prev, newMember]);
  };

  const deleteWorkspaceMember = (id: string) => {
    setWorkspaceMembers((prev) => prev.filter((m) => m.id !== id));
    setSelectedMembers((prev) => prev.filter((mId) => mId !== id));
    setBoards((prevBoards) =>
      prevBoards.map((b) => ({
        ...b,
        lists: b.lists.map((list) => ({
          ...list,
          cards: list.cards.map((card) => {
            if (card.members?.includes(id)) {
              return {
                ...card,
                members: card.members?.filter((mId) => mId !== id) || []
              };
            }
            return card;
          })
        }))
      }))
    );
  };

  const addWorkspaceLabel = (name: string, color: string) => {
    const newLabel: LabelOption = {
      id: `label-${Date.now()}`,
      name,
      color
    };
    setWorkspaceLabels((prev) => [...prev, newLabel]);
  };

  const updateWorkspaceLabel = (id: string, name: string, color: string) => {
    setWorkspaceLabels((prev) =>
      prev.map((l) => (l.id === id ? { ...l, name, color } : l))
    );
  };

  const deleteWorkspaceLabel = (id: string) => {
    // 1. Delete label option
    setWorkspaceLabels((prev) => prev.filter((l) => l.id !== id));
    // 2. Remove active filters
    setSelectedLabels((prev) => prev.filter((lId) => lId !== id));
    // 3. Cascade card bindings
    setBoards((prevBoards) =>
      prevBoards.map((board) => ({
        ...board,
        lists: board.lists.map((list) => ({
          ...list,
          cards: list.cards.map((card) => {
            if (card.labels.includes(id)) {
              return {
                ...card,
                labels: card.labels.filter((lId) => lId !== id)
              };
            }
            return card;
          })
        }))
      }))
    );
  };
  const toggleLabelFilter = (labelId: string) => {
    setSelectedLabels((prev) =>
      prev.includes(labelId) ? prev.filter((id) => id !== labelId) : [...prev, labelId]
    );
  };

  const clearLabelFilters = () => {
    setSelectedLabels([]);
  };

  const setActiveCard = (cardId: string | null, listId: string | null) => {
    setActiveCardId(cardId);
    setActiveCardListId(listId);
  };

  // Boards
  const addBoard = (title: string, color: string) => {
    const newBoard: Board = {
      id: `board-${Date.now()}`,
      title,
      color,
      lists: [
        { id: `list-${Date.now()}-1`, title: "To Do 📝", cards: [] },
        { id: `list-${Date.now()}-2`, title: "In Progress ⚙️", cards: [] },
        { id: `list-${Date.now()}-3`, title: "Done 🎉", cards: [] }
      ]
    };
    setBoards((prev) => [...prev, newBoard]);
    setActiveBoardId(newBoard.id);
  };

  const deleteBoard = (id: string) => {
    if (boards.length <= 1) {
      alert("You must keep at least one board!");
      return;
    }
    const filtered = boards.filter((b) => b.id !== id);
    setBoards(filtered);
    if (activeBoardId === id) {
      setActiveBoardId(filtered[0].id);
    }
  };

  const updateBoardTitle = (id: string, title: string) => {
    setBoards((prev) =>
      prev.map((b) => (b.id === id ? { ...b, title } : b))
    );
  };

  const switchBoard = (id: string) => {
    setActiveBoardId(id);
    setSearchQuery("");
    setSelectedLabels([]);
    setSelectedMembers([]);
    setActiveCard(null, null);
  };

  // Lists
  const addList = (title: string) => {
    if (!activeBoardId) return;
    const newList: List = {
      id: `list-${Date.now()}`,
      title,
      cards: []
    };
    setBoards((prev) =>
      prev.map((b) =>
        b.id === activeBoardId ? { ...b, lists: [...b.lists, newList] } : b
      )
    );
  };

  const deleteList = (listId: string) => {
    if (!activeBoardId) return;
    setBoards((prev) =>
      prev.map((b) =>
        b.id === activeBoardId
          ? { ...b, lists: b.lists.filter((l) => l.id !== listId) }
          : b
      )
    );
  };

  const updateListTitle = (listId: string, title: string) => {
    if (!activeBoardId) return;
    setBoards((prev) =>
      prev.map((b) =>
        b.id === activeBoardId
          ? {
              ...b,
              lists: b.lists.map((l) => (l.id === listId ? { ...l, title } : l))
            }
          : b
      )
    );
  };

  const reorderLists = (sourceIndex: number, targetIndex: number) => {
    if (!activeBoardId || !activeBoard) return;
    const listsCopy = [...activeBoard.lists];
    const [moved] = listsCopy.splice(sourceIndex, 1);
    listsCopy.splice(targetIndex, 0, moved);

    setBoards((prev) =>
      prev.map((b) => (b.id === activeBoardId ? { ...b, lists: listsCopy } : b))
    );
  };

  // Cards
  const addCard = (listId: string, title: string) => {
    if (!activeBoardId) return;
    const newCard: Card = {
      id: `card-${Date.now()}`,
      title,
      description: "",
      labels: [],
      checklist: [],
      comments: [],
      attachments: [],
      activities: [
        {
          id: `act-${Date.now()}`,
          text: "Card created",
          createdAt: new Date().toISOString()
        }
      ],
      createdAt: new Date().toISOString()
    };

    setBoards((prev) =>
      prev.map((b) =>
        b.id === activeBoardId
          ? {
              ...b,
              lists: b.lists.map((l) =>
                l.id === listId ? { ...l, cards: [...l.cards, newCard] } : l
              )
            }
          : b
      )
    );
  };

  const deleteCard = (listId: string, cardId: string) => {
    if (!activeBoardId) return;
    setBoards((prev) =>
      prev.map((b) =>
        b.id === activeBoardId
          ? {
              ...b,
              lists: b.lists.map((l) =>
                l.id === listId
                  ? { ...l, cards: l.cards.filter((c) => c.id !== cardId) }
                  : l
              )
            }
          : b
      )
    );
    if (activeCardId === cardId) {
      setActiveCard(null, null);
    }
  };

  const updateCard = (listId: string, cardId: string, data: Partial<Card>) => {
    if (!activeBoardId) return;
    setBoards((prev) =>
      prev.map((b) => {
        if (b.id !== activeBoardId) return b;
        return {
          ...b,
          lists: b.lists.map((l) => {
            if (l.id !== listId) return l;
            return {
              ...l,
              cards: l.cards.map((c) => {
                if (c.id !== cardId) return c;

                // Build automatic activity audit history based on modified data parameters
                const logs: string[] = [];
                const nowStr = new Date().toISOString();

                if (data.title !== undefined && data.title !== c.title) {
                  logs.push(`Renamed card to "${data.title}"`);
                }
                if (data.description !== undefined && data.description !== c.description) {
                  logs.push(`Updated description`);
                }
                if (data.dueDate !== undefined && data.dueDate !== c.dueDate) {
                  if (data.dueDate) {
                    logs.push(`Changed due date to ${data.dueDate}`);
                  } else {
                    logs.push(`Removed due date`);
                  }
                }
                if (data.cover !== undefined && data.cover !== c.cover) {
                  if (data.cover) {
                    logs.push(`Updated card visual design cover`);
                  } else {
                    logs.push(`Removed card cover banner`);
                  }
                }
                if (data.members !== undefined) {
                  const oldLen = c.members?.length || 0;
                  const newLen = data.members?.length || 0;
                  if (newLen > oldLen) {
                    logs.push(`Assigned new workspace member`);
                  } else if (newLen < oldLen) {
                    logs.push(`Removed assigned member`);
                  }
                }
                if (data.labels !== undefined) {
                  const oldLen = c.labels.length;
                  const newLen = data.labels.length;
                  if (newLen > oldLen) {
                    logs.push(`Assigned color label`);
                  } else if (newLen < oldLen) {
                    logs.push(`Removed card label`);
                  }
                }
                if (data.checklist !== undefined) {
                  if (data.checklist.length > c.checklist.length) {
                    const addedItem = data.checklist[data.checklist.length - 1];
                    logs.push(`Added checklist task: "${addedItem.title}"`);
                  } else if (data.checklist.length < c.checklist.length) {
                    logs.push(`Deleted checklist item`);
                  } else {
                    // Check toggle checkbox state
                    for (let i = 0; i < data.checklist.length; i++) {
                      if (data.checklist[i].completed !== c.checklist[i]?.completed) {
                        logs.push(
                          data.checklist[i].completed
                            ? `Completed task: "${data.checklist[i].title}"`
                            : `Marked task incomplete: "${data.checklist[i].title}"`
                        );
                        break;
                      }
                    }
                  }
                }
                if (data.comments !== undefined) {
                  if (data.comments.length > c.comments.length) {
                    logs.push(`Posted comment`);
                  } else if (data.comments.length < c.comments.length) {
                    logs.push(`Removed comment`);
                  }
                }
                if (data.attachments !== undefined) {
                  if (data.attachments.length > (c.attachments?.length || 0)) {
                    const addedAtt = data.attachments[data.attachments.length - 1];
                    logs.push(`Attached asset: "${addedAtt.name}"`);
                  } else if (data.attachments.length < (c.attachments?.length || 0)) {
                    logs.push(`Removed attachment`);
                  }
                }

                // Add to list of activities
                const newActivities = [...(c.activities || [])];
                logs.forEach((logText) => {
                  newActivities.push({
                    id: `activity-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
                    text: logText,
                    createdAt: nowStr
                  });
                });

                // Cap storage array
                const trimmedActivities = newActivities.slice(-50);

                return {
                  ...c,
                  ...data,
                  activities: trimmedActivities
                };
              })
            };
          })
        };
      })
    );
  };

  const moveCard = (
    cardId: string,
    sourceListId: string,
    targetListId: string,
    targetIndex: number
  ) => {
    if (!activeBoardId || !activeBoard) return;

    setBoards((prev) => {
      return prev.map((b) => {
        if (b.id !== activeBoardId) return b;

        const sourceList = b.lists.find((l) => l.id === sourceListId);
        const targetList = b.lists.find((l) => l.id === targetListId);

        if (!sourceList || !targetList) return b;

        // Clone lists to prevent shared mutability bugs
        let updatedLists = b.lists.map((list) => {
          if (list.id === sourceListId) {
            return {
              ...list,
              cards: list.cards.filter((c) => c.id !== cardId)
            };
          }
          return list;
        });

        // Find the card to be moved
        const cardToMove = sourceList.cards.find((c) => c.id === cardId);
        if (!cardToMove) return b;

        updatedLists = updatedLists.map((list) => {
          if (list.id === targetListId) {
            const cardsCopy = [...list.cards];
            // If dragging within same list, ensure source is removed from the array copy
            if (sourceListId === targetListId) {
              const cleanedCards = cardsCopy.filter((c) => c.id !== cardId);
              cleanedCards.splice(targetIndex, 0, cardToMove);
              return {
                ...list,
                cards: cleanedCards
              };
            } else {
              cardsCopy.splice(targetIndex, 0, cardToMove);
              return {
                ...list,
                cards: cardsCopy
              };
            }
          }
          return list;
        });

        return {
          ...b,
          lists: updatedLists
        };
      });
    });
  };

  const importBoardStructure = (aiLists: any[], replace: boolean) => {
    if (!activeBoardId) return;

    // Map AI lists to standard strongly-typed lists and cards
    const mappedLists: List[] = aiLists.map((l, lIdx) => {
      const listId = `list-${Date.now()}-${lIdx}-${Math.random().toString(36).substring(2, 6)}`;
      return {
        id: listId,
        title: l.name,
        cards: (l.cards || []).map((c: any, cIdx: number) => {
          const cardId = `card-${Date.now()}-${lIdx}-${cIdx}-${Math.random().toString(36).substring(2, 6)}`;
          
          const labelIds: string[] = [];
          if (c.labels && Array.isArray(c.labels)) {
            c.labels.forEach((labelName: string) => {
              const existing = workspaceLabels.find(
                (wl) => wl.name.trim().toLowerCase() === labelName.trim().toLowerCase()
              );
              if (existing) {
                labelIds.push(existing.id);
              } else {
                const colors = [
                  "bg-purple-500 hover:bg-purple-600 text-white",
                  "bg-indigo-500 hover:bg-indigo-600 text-white",
                  "bg-blue-500 hover:bg-blue-600 text-white",
                  "bg-emerald-500 hover:bg-emerald-600 text-white",
                  "bg-pink-500 hover:bg-pink-600 text-white",
                  "bg-amber-500 hover:bg-amber-600 text-white",
                  "bg-red-500 hover:bg-red-600 text-white"
                ];
                const selectedColor = colors[Math.floor(Math.random() * colors.length)];
                const newLabelId = `label-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
                
                setWorkspaceLabels((prev) => {
                  if (prev.some((wl) => wl.name.toLowerCase() === labelName.toLowerCase())) return prev;
                  return [...prev, { id: newLabelId, name: labelName, color: selectedColor }];
                });
                labelIds.push(newLabelId);
              }
            });
          }

          return {
            id: cardId,
            title: c.title,
            description: c.description || "",
            labels: labelIds,
            checklist: (c.checklist || []).map((itemTitle: string, itemIdx: number) => ({
              id: `item-${Date.now()}-${lIdx}-${cIdx}-${itemIdx}-${Math.random().toString(36).substring(2, 6)}`,
              title: itemTitle,
              completed: false
            })),
            comments: [],
            attachments: [],
            activities: [
              {
                id: `act-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
                text: "Created via AI Copilot Smart Planner setup",
                createdAt: new Date().toISOString()
              }
            ],
            createdAt: new Date().toISOString()
          };
        })
      };
    });

    setBoards((prev) =>
      prev.map((b) => {
        if (b.id !== activeBoardId) return b;
        return {
          ...b,
          lists: replace ? mappedLists : [...b.lists, ...mappedLists]
        };
      })
    );
  };

  return (
    <BoardContext.Provider
      value={{
        boards,
        activeBoardId,
        activeBoard,
        searchQuery,
        setSearchQuery,
        selectedLabels,
        toggleLabelFilter,
        clearLabelFilters,
        selectedMembers,
        toggleMemberFilter,
        clearMemberFilters,
        activeCardId,
        activeCardListId,
        setActiveCard,
        
        // Supabase sync
        isSupabaseConfigured,
        supabaseStatus,
        supabaseError,
        isRealtimeSync,
        setIsRealtimeSync,
        pushWorkspaceToSupabase,
        pullWorkspaceFromSupabase,

        workspaceMembers,
        addWorkspaceMember,
        deleteWorkspaceMember,

        // Custom Labels
        workspaceLabels,
        addWorkspaceLabel,
        updateWorkspaceLabel,
        deleteWorkspaceLabel,
        addBoard,
        deleteBoard,
        updateBoardTitle,
        switchBoard,
        addList,
        deleteList,
        updateListTitle,
        reorderLists,
        addCard,
        deleteCard,
        updateCard,
        moveCard,

        // AI utilities
        importBoardStructure
      }}
    >
      {children}
    </BoardContext.Provider>
  );
};

export const useBoards = () => {
  const context = useContext(BoardContext);
  if (context === undefined) {
    throw new Error("useBoards must be used within a BoardProvider");
  }
  return context;
};
