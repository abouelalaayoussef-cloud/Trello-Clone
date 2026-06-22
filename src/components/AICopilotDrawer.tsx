import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useBoards } from "../context/BoardContext";
import { 
  Bot, 
  Sparkles, 
  Cpu, 
  X, 
  Loader2, 
  Check, 
  Plus, 
  Activity, 
  AlertCircle, 
  ListTodo, 
  HelpCircle,
  TrendingUp,
  FileCheck2,
  Clock
} from "lucide-react";

interface AICopilotDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

type AITab = "planner" | "coach";

export const AICopilotDrawer: React.FC<AICopilotDrawerProps> = ({ isOpen, onClose }) => {
  const { activeBoard, importBoardStructure } = useBoards();
  
  const [activeTab, setActiveTab] = useState<AITab>("planner");
  
  // Tab 1: Planner States
  const [plannerPrompt, setPlannerPrompt] = useState("");
  const [plannerReplace, setPlannerReplace] = useState(false);
  const [isPlanning, setIsPlanning] = useState(false);
  const [plannerError, setPlannerError] = useState<string | null>(null);
  const [plannerSuccess, setPlannerSuccess] = useState(false);

  // Tab 2: Agile Coach States
  const [coachReport, setCoachReport] = useState<string | null>(null);
  const [isAuditing, setIsAuditing] = useState(false);
  const [coachError, setCoachError] = useState<string | null>(null);

  // Pre-configured Prompt Quick Buttons
  const PRESET_TEMPLATES = [
    {
      label: "🚀 Agile Sprint",
      desc: "Backlog, In Progress, QA, and Done lists for team software sprints.",
      prompt: "Configure a complete Agile Scrum Board for a new web app project, containing Backlog, Ready for Dev, Ongoing Sprint, Quality Assurance review, and Done columns. Create key development cards like 'Setup Database Schema', 'Implement JWT Authentication', and 'Optimize Webpack Bundle'."
    },
    {
      label: "☕ Coffee Shop Launch",
      desc: "Milestones, licensing, inventory setups, and interior design trackers.",
      prompt: "Step-by-step rollout plan for starting a local specialty coffee shop. Include lists for Registry & Permits, Exterior Designing, Equipment purchase, Hiring process, and Grand Launch day setup. Add concrete sub-tasks for ordering Espresso machine and municipal health inspections."
    },
    {
      label: "📊 Marketing Campaign",
      desc: "Content creation pipeline, asset mockups, and paid media funnels.",
      prompt: "Setup a multi-channel digital marketing campaign workspace. Lists for Strategy & KPIs, Asset Mockups, Copywriting, Paid Ad Funnel Setup, and Analytics Setup. Cards should cover LinkedIn banners, drafting ad copy, and allocating budget across Google Ads and TikTok."
    },
    {
      label: "🔍 Developer Onboarding",
      desc: "Setup guides, security access keys, and training assignments.",
      prompt: "Onboarding checklist dashboard for a senior fullstack engineer joining a technology team. Lists for Day 1 Setup, Security & Credentials (with secrets/access guides), Codebase Overview, and Week 1 Milestone deliveries. Sub tasks for cloning repo, joining Slack workspace, and running local Docker container."
    }
  ];

  // Request the board planner
  const handleGenerateTemplate = async (promptText: string) => {
    if (!promptText.trim()) return;
    setIsPlanning(true);
    setPlannerError(null);
    setPlannerSuccess(false);

    try {
      const response = await fetch("/api/copilot/board-planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: promptText,
          existingBoardTitle: activeBoard?.title
        })
      });

      if (!response.ok) {
        throw new Error("Unable to contact AI Copilot. Ensure Gemini API key is configured.");
      }

      const data = await response.json();
      if (!data.lists || !Array.isArray(data.lists)) {
        throw new Error("Invalid structure returned by the Smart Planner API.");
      }

      // Execute bulk board state import
      importBoardStructure(data.lists, plannerReplace);
      
      setPlannerSuccess(true);
      setPlannerPrompt("");
      // Hide success message after 4s
      setTimeout(() => setPlannerSuccess(false), 4000);
    } catch (err: any) {
      console.error(err);
      setPlannerError(err?.message || "An expected network mismatch occurred.");
    } finally {
      setIsPlanning(false);
    }
  };

  // Run Board Health Audit
  const handleRunHealthAudit = async () => {
    if (!activeBoard) return;
    setIsAuditing(true);
    setCoachError(null);
    setCoachReport(null);

    try {
      const response = await fetch("/api/copilot/board-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          boardState: activeBoard
        })
      });

      if (!response.ok) {
        throw new Error("Failed to compile board coach analysis query.");
      }

      const data = await response.json();
      setCoachReport(data.report || "No analysis could be drafted.");
    } catch (err: any) {
      console.error(err);
      setCoachError(err?.message || "Internal database connection failure during scan.");
    } finally {
      setIsAuditing(false);
    }
  };

  // Render processed markdown helper (for Coach report)
  const renderFormattedReport = (text: string) => {
    const lines = text.split("\n");
    return (
      <div className="space-y-3.5 text-xs text-white/80 leading-relaxed text-left">
        {lines.map((line, idx) => {
          const trimmed = line.trim();
          
          // Row formatting
          if (trimmed.startsWith("###")) {
            return (
              <h4 key={idx} className="text-sm font-bold text-indigo-300 pt-3 flex items-center gap-1.5 border-b border-white/5 pb-1 uppercase tracking-wider font-sans">
                <Sparkles className="w-4 h-4 text-purple-400" />
                {trimmed.replace("###", "").trim()}
              </h4>
            );
          }
          if (trimmed.startsWith("##") || trimmed.startsWith("#")) {
            return (
              <h3 key={idx} className="text-base font-extrabold text-white pt-4 flex items-center gap-2 border-l-4 border-indigo-500 pl-3.5 my-3 font-sans">
                <Bot className="w-5 h-5 text-indigo-400" />
                {trimmed.replace(/^#+/, "").trim()}
              </h3>
            );
          }
          if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
            // Check if it represents a nested item with bold title
            const content = trimmed.replace(/^[-*]\s*/, "");
            const boldMatch = content.match(/^\*\*(.*?)\*\*:(.*)/);
            if (boldMatch) {
              return (
                <div key={idx} className="flex gap-2.5 items-start pl-4 border-l border-white/5 py-1">
                  <span className="text-indigo-400 shrink-0 font-bold">•</span>
                  <span>
                    <strong className="text-white font-semibold">{boldMatch[1]}</strong>
                    <span className="text-white/70">{boldMatch[2]}</span>
                  </span>
                </div>
              );
            }
            return (
              <div key={idx} className="flex gap-2.5 items-start pl-4 border-l border-white/5 py-1">
                <span className="text-purple-400 shrink-0">•</span>
                <span className="text-white/80">{content}</span>
              </div>
            );
          }
          // Highlight inline bold text blocks
          if (trimmed.length === 0) return <div key={idx} className="h-2" />;

          return (
            <p key={idx} className="text-white/70 pl-1 font-sans">
              {trimmed}
            </p>
          );
        })}
      </div>
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Main Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-90"
          />

          {/* Draggable Drawer Canvas */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 180 }}
            className="fixed right-0 top-0 bottom-0 w-full sm:w-120 bg-slate-900 border-l border-white/10 shadow-2xl z-100 flex flex-col h-full overflow-hidden select-none"
          >
            {/* Drawer Header (Iridescent Glass) */}
            <div className="p-5 border-b border-white/10 bg-linear-to-r from-slate-900 via-indigo-950/20 to-slate-900 flex items-center justify-between shrink-0 relative">
              {/* Corner Mesh Accent */}
              <div className="absolute right-0 top-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
              
              <div className="flex items-center gap-2.5">
                <div className="bg-linear-to-tr from-indigo-500 to-purple-600 p-2 rounded-xl shadow-lg shadow-indigo-500/20 text-white shrink-0">
                  <Bot className="w-5 h-5 text-white animate-bounce" />
                </div>
                <div className="text-left">
                  <h2 className="text-sm font-bold text-slate-100 flex items-center gap-1.5 font-sans">
                    Workspace Copilot
                    <span className="text-[9px] font-mono bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 px-1.5 py-0.5 rounded-full uppercase font-bold tracking-wider">
                      Smart AI
                    </span>
                  </h2>
                  <p className="text-[10px] text-white/40 font-medium font-sans">Empowering your planning workspace</p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-1.5 rounded-lg border border-white/5 bg-white/5 text-white/60 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Custom Glowing Tabs Nav */}
            <div className="bg-slate-950/45 px-4 py-2 border-b border-white/5 flex gap-2 shrink-0">
              <button
                onClick={() => setActiveTab("planner")}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 border cursor-pointer ${
                  activeTab === "planner"
                    ? "bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-600/15"
                    : "bg-transparent border-transparent text-white/45 hover:text-white"
                }`}
              >
                <Cpu className="w-3.5 h-3.5" />
                <span>Smart Planner</span>
              </button>

              <button
                onClick={() => setActiveTab("coach")}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 border cursor-pointer ${
                  activeTab === "coach"
                    ? "bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-600/15"
                    : "bg-transparent border-transparent text-white/45 hover:text-white"
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Agile Board Coach</span>
              </button>
            </div>

            {/* Scrollable Content Pane */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5 scrollbar-thin">
              {activeTab === "planner" ? (
                <>
                  {/* Dynamic Alert description banner */}
                  <div className="bg-indigo-950/30 border border-indigo-500/20 p-3.5 rounded-xl flex gap-3 text-left">
                    <div className="bg-indigo-500/10 p-1.5 rounded-lg text-indigo-400 shrink-0 h-fit">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div className="space-y-1 font-sans">
                      <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-widest">Workspace Generator</h4>
                      <p className="text-[11px] text-white/60 leading-normal">
                        Type a goal, milestone, or business vision into the box. Gemini will construct tailored high-priority checklists, column structures, and categories to bootstrap your board.
                      </p>
                    </div>
                  </div>

                  {/* Pre-made Templates Section */}
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-extrabold text-white/80 text-left uppercase tracking-wider flex items-center gap-1.5">
                      <ListTodo className="w-3.5 h-3.5 text-indigo-400" />
                      Browse Presets
                    </h3>
                    <div className="grid grid-cols-1 gap-2">
                      {PRESET_TEMPLATES.map((tmpl) => (
                        <button
                          key={tmpl.label}
                          disabled={isPlanning}
                          onClick={() => {
                            setPlannerPrompt(tmpl.prompt);
                            handleGenerateTemplate(tmpl.prompt);
                          }}
                          className="p-3 bg-white/3 border border-white/5 hover:border-indigo-500/30 rounded-xl text-left hover:bg-white/5 transition-all group disabled:opacity-50 cursor-pointer"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white group-hover:text-indigo-300 transition-colors">
                              {tmpl.label}
                            </span>
                            <span className="text-[10px] bg-white/5 border border-white/10 text-white/40 px-1.5 py-0.5 rounded uppercase tracking-widest font-mono group-hover:bg-indigo-500/10 group-hover:text-indigo-200 transition-all font-bold">
                              Quick Apply
                            </span>
                          </div>
                          <p className="text-[10px] text-white/45 mt-1 font-sans leading-normal">
                            {tmpl.desc}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Divider line */}
                  <div className="border-t border-white/5 flex items-center justify-center relative py-2">
                    <span className="absolute bg-slate-900 px-3.5 text-[9px] text-white/30 uppercase tracking-widest font-mono">
                      or customize Setup
                    </span>
                  </div>

                  {/* Custom Prompt Box */}
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleGenerateTemplate(plannerPrompt);
                    }}
                    className="space-y-4"
                  >
                    <div className="space-y-1.5 text-left">
                      <label className="text-[10px] uppercase tracking-widest font-bold text-slate-400 font-sans">
                        Describe What You Are Building
                      </label>
                      <textarea
                        required
                        value={plannerPrompt}
                        disabled={isPlanning}
                        onChange={(e) => setPlannerPrompt(e.target.value)}
                        placeholder="e.g. A roadmap for starting an organic gardening store containing marketing, logistics, store construction checklists..."
                        className="w-full h-24 bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white placeholder-white/20 focus:outline-none focus:border-indigo-500 focus:bg-white/10 transition leading-relaxed resize-none font-sans"
                      />
                    </div>

                    {/* Replace / Append controls */}
                    <div className="flex items-center justify-between bg-white/3 border border-white/5 p-3 rounded-xl">
                      <div className="text-left font-sans">
                        <div className="text-xs font-bold text-white">Board Overwrite Strategy</div>
                        <p className="text-[10px] text-white/40">Append to present board, or replace completely</p>
                      </div>
                      <div className="flex bg-white/5 p-1 rounded-lg border border-white/10">
                        <button
                          type="button"
                          onClick={() => setPlannerReplace(false)}
                          className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                            !plannerReplace 
                              ? "bg-indigo-600 text-white fill-indigo" 
                              : "text-white/40 hover:text-white"
                          }`}
                        >
                          Append
                        </button>
                        <button
                          type="button"
                          onClick={() => setPlannerReplace(true)}
                          className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                            plannerReplace 
                              ? "bg-red-600 text-white" 
                              : "text-white/40 hover:text-white"
                          }`}
                        >
                          Fresh Replace
                        </button>
                      </div>
                    </div>

                    {/* Action buttons with loaders */}
                    <div className="space-y-2">
                      <button
                        type="submit"
                        disabled={isPlanning || !plannerPrompt.trim()}
                        className="w-full h-11 bg-linear-to-tr from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-xs font-extrabold shadow-lg shadow-indigo-600/10 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
                      >
                        {isPlanning ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin text-white" />
                            <span>Gemini Designing Board Structure...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4 text-purple-200" />
                            <span>🌟 Generate Workspace Template</span>
                          </>
                        )}
                      </button>

                      {plannerError && (
                        <div className="bg-red-500/10 border border-red-500/20 px-3 py-2.5 rounded-xl text-[11px] text-red-400 flex items-center gap-2 text-left font-sans leading-normal">
                          <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                          <span>{plannerError}</span>
                        </div>
                      )}

                      {plannerSuccess && (
                        <div className="bg-green-500/10 border border-green-500/20 px-3 py-2.5 rounded-xl text-[11px] text-green-400 flex items-center gap-2 text-left font-sans leading-normal">
                          <Check className="w-4 h-4 text-green-500 shrink-0" />
                          <span>AI Template workspace loaded successfully! Added lists containing customized cards, labels, and action checklists.</span>
                        </div>
                      )}
                    </div>
                  </form>
                </>
              ) : (
                <>
                  {/* Tab 2: Board Coach / Agile Auditor */}
                  <div className="bg-indigo-950/30 border border-indigo-500/20 p-3.5 rounded-xl flex gap-3 text-left">
                    <div className="bg-indigo-500/10 p-1.5 rounded-lg text-indigo-400 shrink-0 h-fit">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <div className="space-y-1 font-sans">
                      <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-widest">Agile Board Auditor</h4>
                      <p className="text-[11px] text-white/60 leading-normal">
                        Launches a real-time smart diagnostics check on your board. The Coach analyzes card counts, workloads, deadlines, column flow, and checklist accomplishments to issue an advisory roadmap.
                      </p>
                    </div>
                  </div>

                  {/* Audit trigger section */}
                  <div className="space-y-4">
                    <button
                      onClick={handleRunHealthAudit}
                      disabled={isAuditing}
                      className="w-full h-11 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-extrabold shadow-lg shadow-indigo-600/10 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
                    >
                      {isAuditing ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-white" />
                          <span>Board Coach Scanning Cards...</span>
                        </>
                      ) : (
                        <>
                          <Cpu className="w-4 h-4 text-indigo-200" />
                          <span>🔍 Run Workspace Agile Diagnostic Check</span>
                        </>
                      )
                    }
                    </button>

                    {coachError && (
                      <div className="bg-red-500/10 border border-red-500/20 px-3 py-2.5 rounded-xl text-[11px] text-red-400 flex items-center gap-2 text-left font-sans leading-normal">
                        <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                        <span>{coachError}</span>
                      </div>
                    )}
                  </div>

                  {/* Beautiful structured Report Output panel */}
                  {isAuditing && (
                    <div className="py-12 flex flex-col items-center justify-center gap-3 border border-white/5 bg-white/2 rounded-2xl">
                      <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
                      <div className="space-y-0.5 text-center font-sans">
                        <p className="text-xs text-white/80 font-semibold uppercase tracking-wider">Analyzing project streams...</p>
                        <p className="text-[10px] text-white/40">Evaluating member constraints and deadlines</p>
                      </div>
                    </div>
                  )}

                  {!isAuditing && coachReport && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="border border-white/10 rounded-2xl p-5 bg-slate-950/50 shadow-inner relative max-h-125 overflow-y-auto scrollbar-thin"
                    >
                      <div className="absolute right-4 top-4 opacity-10">
                        <Bot className="w-16 h-16 text-indigo-500" />
                      </div>
                      
                      {renderFormattedReport(coachReport)}
                    </motion.div>
                  )}

                  {!isAuditing && !coachReport && (
                    <div className="py-12 border border-white/5 border-dashed bg-white/1 rounded-2xl flex flex-col items-center justify-center text-center gap-2 px-6">
                      <HelpCircle className="w-8 h-8 text-white/20" />
                      <div className="space-y-0.5 font-sans">
                        <p className="text-xs text-white/55 font-semibold">No report generated in this session.</p>
                        <p className="text-[10px] text-white/30">Click the Diagnostic button above to invoke your AI manager.</p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Aesthetic Branding Footer (Simple Accent) */}
            <div className="p-4 border-t border-white/5 bg-slate-950/40 flex items-center justify-center gap-1.5 shrink-0 select-none">
              <Cpu className="w-3 text-indigo-400 animate-pulse" />
              <span className="text-[10px] text-white/30 uppercase font-mono tracking-widest font-bold">
                Trello Gemini Copilot integration
              </span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
