import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment configurations
dotenv.config();

const app = express();
const PORT = 3000;

// Set up server parsing capabilities
app.use(express.json());

// Lazy-initialize the Google Gen AI client safely
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please set it in your environment variables.");
    }
    aiClient = new GoogleGenAI({ apiKey: key });
  }
  return aiClient;
}

// ==========================================
// API 1: AI BOARD TEMPLATE PLANNER
// ==========================================
app.post("/api/copilot/board-planner", async (req, res) => {
  try {
    const { prompt, existingBoardTitle } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "A prompt is required to generate a workspace plan." });
    }

    const ai = getAiClient();
    
    const systemPrompt = `You are a world-class Agile Project Manager and Scrum Master. Your job is to generate a fully customized project board template based on a user's prompt.
You must return only valid, parsable JSON following the response schema specified. Do not include markdown wraps or block texts.

The response schema represents a set of lists, cards, and labels.
Each list should have a name.
Each list contains a list of cards.
Each card contains a title, description, initial checklist (array of simple text strings for sub-tasks) and optional labels (choose matching names like "Critical", "UI Design", "High Priority", "Database", "Backend", "Frontend", "Testing", "Blocker").

Keep titles creative but practical. Create around 3-4 lists, with 2-4 key cards in each list to keep it focused. Ensure checklist items represent concrete actionable sub-tasks.`;

    const userPrompt = `Generate a board setup for: "${prompt}".
Active Board Title currently: "${existingBoardTitle || "Trello workspace"}".`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        { role: "user", parts: [{ text: `${systemPrompt}\n\nUser Prompt: ${userPrompt}` }] }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          required: ["lists"],
          properties: {
            lists: {
              type: "ARRAY",
              description: "The columns/lists of cards to establish",
              items: {
                type: "OBJECT",
                required: ["name", "cards"],
                properties: {
                  name: { type: "STRING", description: "Name of the list column (e.g. Backlog, In Progress, Sprint Completed)" },
                  cards: {
                    type: "ARRAY",
                    items: {
                      type: "OBJECT",
                      required: ["title", "description", "checklist", "labels"],
                      properties: {
                        title: { type: "STRING", description: "Title of the card" },
                        description: { type: "STRING", description: "Contextual detail explanation of the task" },
                        checklist: {
                          type: "ARRAY",
                          description: "Sub-task checklist step items for this card",
                          items: { type: "STRING" }
                        },
                        labels: {
                          type: "ARRAY",
                          description: "Recommended labels/attributes (e.g., 'Core Interface', 'Backend Node', 'UX Design', 'Critical Bug')",
                          items: { type: "STRING" }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });

    const jsonText = response.text || "{}";
    const data = JSON.parse(jsonText);
    res.json(data);
  } catch (error: any) {
    console.error("Board planner API failed:", error);
    res.status(500).json({ error: error?.message || "Internal AI Copilot error" });
  }
});

// ==========================================
// API 2: INTERACTIVE BOARD COACH & AUDITOR
// ==========================================
app.post("/api/copilot/board-audit", async (req, res) => {
  try {
    const { boardState } = req.body;
    if (!boardState) {
      return res.status(400).json({ error: "Board state is required for analysis." });
    }

    const ai = getAiClient();

    const systemPrompt = `You are an elite Agile Agile Coach and Board Optimizer.
Analyze the target workspace board data provided. Your response should be a beautifully designed, encouraging, but highly analytical report in robust Markdown format.
Highlight:
1. **Board Summary Metrics**: Highlight card velocity, distribution across columns, checklist completeness.
2. **Workload & Allocation**: Give supportive feedback on user member tasks (who has too many items, who is empty).
3. **Bottleneck Diagnostics**: Point out columns piling up (e.g., too many in progress), items without due dates, or cards that seem overdue.
4. **Actionable Recommendations**: Give 3-4 specific, step-by-step suggestions the team should execute right away to clean up the workspace.

Format with bold typography, custom section dividers, and make sure the tone is ultra-professional, smart, and insightful.`;

    const userPrompt = `Here is the current active board JSON layout:
${JSON.stringify(boardState, null, 2)}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        { role: "user", parts: [{ text: `${systemPrompt}\n\nBoard State:\n${userPrompt}` }] }
      ]
    });

    res.json({ report: response.text });
  } catch (error: any) {
    console.error("Board audit API failed:", error);
    res.status(500).json({ error: error?.message || "Internal AI Coach error" });
  }
});

// ==========================================
// API 3: CARD DETAIL AUTOMATIC SUBTASK SUBDIVIDER
// ==========================================
app.post("/api/copilot/card-checklist", async (req, res) => {
  try {
    const { cardTitle, cardDescription, existingChecklistCount } = req.body;
    if (!cardTitle) {
      return res.status(400).json({ error: "Card title is required." });
    }

    const ai = getAiClient();

    const systemPrompt = `You are a developer work planner. Given a card title and description, break down the project goal into 5 highly concrete, technical, sequential checklist/task items.
Return ONLY a valid parsable JSON object containing a 'subtasks' array of strings. Do not explain, wrap in markdown, or add trailing/leading text.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `${systemPrompt}\n\nTask details:\nTitle: "${cardTitle}"\nDescription: "${cardDescription || "No description provided."}"\nCurrent checklists count: ${existingChecklistCount || 0}`
            }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          required: ["subtasks"],
          properties: {
            subtasks: {
              type: "ARRAY",
              description: "Array of distinct action items (e.g. ['Assemble PostgreSQL database connection client', 'Test auth middleware endpoints'])",
              items: { type: "STRING" }
            }
          }
        }
      }
    });

    const jsonText = response.text || "{}";
    const data = JSON.parse(jsonText);
    res.json(data);
  } catch (error: any) {
    console.error("Checklist API failed:", error);
    res.status(500).json({ error: error?.message || "Internal AI sub-task planner error" });
  }
});

// ==========================================
// CORE SYSTEM INGRESS & VITE DEV INTEGRATION
// ==========================================
async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    console.log("Configuring dev mode. Mounting Vite middleware.");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Configuring production mode. Serving static assets.");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[AI Copilot Ready] Server running on http://localhost:${PORT}`);
  });
}

startServer();
