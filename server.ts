import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json());

// Helper to initialize GenAI server-side
function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is missing.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// AI Productivity Insight Generator Endpoint
app.post("/api/ai/insight", async (req, res) => {
  try {
    const { stats, recentTasks, activeProject } = req.body;

    const ai = getGenAI();
    const prompt = `You are an elite productivity coach and flow state specialist for high performers.
Analyze the following user productivity data and provide a concise, highly actionable daily insight and 2 recommendations.

Current Stats:
- Streak: ${stats?.streakDays || 14} days
- Productivity Score: ${stats?.score || 94}/100
- Total Minutes Focused Today: ${stats?.totalMinutesToday || 120} mins
- Active Focus Project: ${activeProject || "Q3 Strategy"}
- Recent Tasks: ${JSON.stringify(recentTasks || [])}

Respond with valid JSON in this structure:
{
  "title": "Peak Focus Hours / Strategic Insight Title",
  "metric": "e.g., 9AM - 12PM or +18% Deep Work",
  "detail": "A crisp, empowering 2-sentence explanation with clear actionable advice for optimizing flow state today."
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.7,
      },
    });

    const text = response.text || "{}";
    const data = JSON.parse(text);
    res.json(data);
  } catch (error: any) {
    console.error("AI Insight Error:", error);
    res.status(500).json({
      error: "Failed to generate AI insight",
      fallback: {
        title: "Peak Focus Hours",
        metric: "9AM - 12PM",
        detail: "You are 42% more likely to enter a deep flow state during morning hours. Schedule your highest complexity task next.",
      },
    });
  }
});

// AI Task Decomposition Endpoint
app.post("/api/ai/breakdown", async (req, res) => {
  const { taskTitle, project } = req.body || {};
  if (!taskTitle) {
    return res.status(400).json({ error: "taskTitle is required" });
  }

  try {
    const ai = getGenAI();
    const prompt = `Break down the following high-level work task into 3 to 5 clear, concrete, sequential actionable sub-tasks.
Task: "${taskTitle}"
Project: "${project || "General"}"

For each sub-task, provide a title, duration in minutes (e.g. 15, 30, 45), and priority ("high", "medium", or "low").

Respond with valid JSON in this exact structure:
{
  "subtasks": [
    {
      "title": "Subtask title",
      "durationMinutes": 30,
      "priority": "high",
      "dueText": "Due today"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.5,
      },
    });

    const text = response.text || "{}";
    const data = JSON.parse(text);
    res.json(data);
  } catch (error: any) {
    console.error("AI Breakdown Error:", error);
    res.status(500).json({
      error: "Failed to break down task",
      subtasks: [
        { title: `Research & outline ${taskTitle}`, durationMinutes: 20, priority: "high", dueText: "Due today" },
        { title: `Draft core content for ${taskTitle}`, durationMinutes: 45, priority: "high", dueText: "Due today" },
        { title: `Review and finalize ${taskTitle}`, durationMinutes: 15, priority: "medium", dueText: "Due today" },
      ],
    });
  }
});

// AI Focus Coach Advice Chat Endpoint
app.post("/api/ai/coach", async (req, res) => {
  try {
    const { message, stats, sessionHistory } = req.body;
    const ai = getGenAI();

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `You are 'Flow AI', a dedicated focus and productivity advisor.
The user is currently in a deep focus dashboard.
Context: Streak: ${stats?.streakDays || 14} days, Score: ${stats?.score || 94}.
User prompt: "${message}"

Give a direct, warm, concise, and highly pragmatic answer (2-3 sentences max). Suggest specific timer adjustments or techniques like Pomodoro, Time-blocking, or 52/17 rule when appropriate.`,
      config: {
        temperature: 0.7,
      },
    });

    res.json({ reply: response.text });
  } catch (error: any) {
    console.error("AI Coach Error:", error);
    res.status(500).json({
      reply: "To stay in peak flow state, try breaking down large tasks into 25-minute sprints with 5-minute restorative breaks.",
    });
  }
});

// Vite & Static file handling setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
