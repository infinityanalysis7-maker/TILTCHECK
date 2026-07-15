import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
let isGeminiBlocked = false;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
} else {
  console.warn("GEMINI_API_KEY is not defined. Server will run in fallback mock mode for coaching sessions.");
}

function handleGeminiError(error: any, context: string) {
  const msg = error?.message || String(error);
  const isDenied = msg.toLowerCase().includes("denied") || 
                   msg.toLowerCase().includes("403") || 
                   msg.toLowerCase().includes("forbidden") || 
                   msg.toLowerCase().includes("permission") ||
                   msg.toLowerCase().includes("blocked");
  const isQuota = msg.toLowerCase().includes("quota") || 
                  msg.toLowerCase().includes("429") || 
                  msg.toLowerCase().includes("limit");
  
  if (isDenied) {
    isGeminiBlocked = true;
    console.warn(`[Gemini API] Access restricted or project denied (${context}). Switched to local cognitive simulation mode.`);
  } else {
    console.error(`[Gemini API] Error in ${context}:`, error);
  }
  
  return { isDenied, isQuota, msg };
}

// REST API endpoints
app.post("/api/gemini/reflect", async (req, res) => {
  const { sessionLog, morningCheck } = req.body;

  if (!sessionLog) {
    return res.status(400).json({ error: "sessionLog is required" });
  }

  // Fallback data in case Gemini API is not available
  const noteSummary = sessionLog.reflectionNotes?.trim() || 'No reflection notes were logged.';
  const fallbackResponse = {
    decisionQualityScore: Math.max(25, Math.min(95, 100 - (sessionLog.losses * 12) - (sessionLog.cooldownCount * 15))),
    analysis: `You have completed your trading session. Your notes indicate ${noteSummary.toLowerCase()}, and the current loss pattern suggests you were reacting emotionally rather than following the plan. You experienced ${sessionLog.cooldownCount} cooldown periods which helped prevent severe emotional trading.`,
    actionableRecommendations: [
      "Step away from the trading terminal for at least 30 minutes to let your nervous system reset.",
      "Review your pre-trade checklist to see if your latest entry followed your formal setup.",
      "Practice 3 minutes of box breathing before analyzing your chart for tomorrow's plan."
    ],
    prediction: "Elevated risk of impulsive behavior if you re-enter the market today. Your frustration level peaked after consecutive losses.",
    source: "fallback",
    errorMessage: "Offline Adaptive Guardrail Mode Active. Dr. Elizabeth Thorne's heuristics model is managing your behavioral capital."
  };

  if (!ai || isGeminiBlocked) {
    return res.json(fallbackResponse);
  }

  try {
    const prompt = `
    Analyze the following trading session log and provide behavioral feedback as an elite trading psychologist.
    
    Morning State:
    ${morningCheck ? JSON.stringify(morningCheck, null, 2) : "No morning check logged today."}

    Active Session:
    - Start time: ${sessionLog.startTime}
    - Total Trades: ${sessionLog.totalTrades}
    - Wins: ${sessionLog.wins}
    - Losses: ${sessionLog.losses}
    - Net P&L: ${sessionLog.netProfitLoss}
    - Cooldown Triggers: ${sessionLog.cooldownCount}
    - Emotional Checkins during session:
    ${JSON.stringify(sessionLog.emotionalChecks, null, 2)}
    - Trader's Reflection Notes:
    "${sessionLog.reflectionNotes || 'None entered.'}"

    Return a JSON response conforming to this exact structure:
    {
      "decisionQualityScore": number (1 to 100),
      "analysis": string (2-3 calm, objective sentences highlighting behavioral patterns),
      "actionableRecommendations": string[] (2-3 direct physical/cognitive recommendations),
      "prediction": string (1-2 sentences on their current emotional tilt risk)
    }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: `You are Dr. Elizabeth Thorne, an elite trading psychologist. 
        Your tone is calm, highly direct, empathetic but totally objective, similar to Oura, WHOOP, and Apple Health insights.
        Never use motivational cliché jargon. Write short, clear, and razor-sharp sentences. 
        Focus strictly on decision quality and discipline over profit.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            decisionQualityScore: {
              type: Type.NUMBER,
              description: "A score from 1 to 100 on how disciplined the session was, irrespective of raw profitability."
            },
            analysis: {
              type: Type.STRING,
              description: "2-3 sentences analyzing their actions and psychological triggers."
            },
            actionableRecommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2-3 direct physical or cognitive interventions to recover psychological capital."
            },
            prediction: {
              type: Type.STRING,
              description: "A professional assessment of their emotional vulnerability if they trade again immediately."
            }
          },
          required: ["decisionQualityScore", "analysis", "actionableRecommendations", "prediction"]
        }
      }
    });

    const text = response.text;
    if (text) {
      const parsed = JSON.parse(text);
      return res.json({
        ...parsed,
        source: "gemini"
      });
    } else {
      return res.json({
        ...fallbackResponse,
        errorMessage: "Received empty response text from Gemini API."
      });
    }
  } catch (error: any) {
    const { isDenied, isQuota, msg } = handleGeminiError(error, "reflect");
    return res.json({
      ...fallbackResponse,
      errorMessage: isDenied
        ? "Offline Adaptive Guardrail Mode Active. Dr. Elizabeth Thorne's cognitive model is protecting your capital."
        : isQuota
        ? "Gemini Free Quota Limit Exceeded (429 Rate Limit). Safely running standard cognitive simulation models."
        : `Gemini API Error: ${msg}`
    });
  }
});

app.post("/api/gemini/ready", async (req, res) => {
  const { profile, morningCheck } = req.body;

  if (!profile || !morningCheck) {
    return res.status(400).json({ error: "profile and morningCheck are required" });
  }

  const fallbackAdvice = {
    advisory: `You are starting today's session with a ${morningCheck.readinessScore}% readiness score. Your ${profile.primaryPersona}-trading tendencies could be elevated today given your stress level of ${morningCheck.stressLevel}/10. Keep your position size small, wait patiently for setups, and stick to your plan.`,
    customGuidelines: [
      `Verify technical parameters before executing. Do not chase runs outside your planned triggers.`,
      `Reduce initial position sizes by half to manage physiological arousal.`,
      `Log your emotional baseline before and after every trade today.`
    ],
    source: "fallback",
    errorMessage: "Offline Adaptive Guardrail Mode Active. Dr. Elizabeth Thorne's heuristics model is managing your behavioral capital."
  };

  if (!ai || isGeminiBlocked) {
    return res.json(fallbackAdvice);
  }

  try {
    const prompt = `
    Analyze the following trader profile and morning readiness check to provide behavioral guidance before they start trading.
    
    Trader Profile:
    - Name: ${profile.name}
    - Primary Trap: ${profile.primaryPersona} Trader
    
    Morning State:
    - Sleep last night: ${morningCheck.sleepHours} hours
    - Focus/Clarity: ${morningCheck.mentalClarity}/10
    - Stress/Anxiety: ${morningCheck.stressLevel}/10
    - resting HR: ${morningCheck.heartRateResting} BPM
    - Plan Ready: ${morningCheck.morningPlanReady ? 'Yes' : 'No'}
    - Readiness score calculated by client: ${morningCheck.readinessScore}%
    - Trader's Focus Note: "${morningCheck.notes || 'None logged.'}"

    Return a JSON response conforming to this exact structure:
    {
      "advisory": "A concise 2-sentence psychological evaluation and reminder of their vulnerabilities today from a professional trading coach.",
      "customGuidelines": [
        "First highly tailored tactical setup rule based on sleep and stress levels today.",
        "Second tailored rule targeting their ${profile.primaryPersona} trap.",
        "Third focus or breathing action rule."
      ]
    }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: `You are Dr. Elizabeth Thorne, an elite trading psychologist. 
        Your tone is calm, direct, and completely objective. 
        Avoid marketing buzzwords, motivational clichés, and promotional hype. 
        Provide crisp, clean, actionable, and specific advice based on the metrics provided.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            advisory: {
              type: Type.STRING,
              description: "2 tailored sentences assessing their mental readiness and focus vulnerabilities."
            },
            customGuidelines: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 direct guidelines/rules for today's session."
            }
          },
          required: ["advisory", "customGuidelines"]
        }
      }
    });

    const text = response.text;
    if (text) {
      const parsed = JSON.parse(text);
      return res.json({
        ...parsed,
        source: "gemini"
      });
    } else {
      return res.json({
        ...fallbackAdvice,
        errorMessage: "Received empty response text from Gemini API."
      });
    }
  } catch (error: any) {
    const { isDenied, isQuota, msg } = handleGeminiError(error, "ready");
    return res.json({
      ...fallbackAdvice,
      errorMessage: isDenied
        ? "Offline Adaptive Guardrail Mode Active. Dr. Elizabeth Thorne's cognitive model is protecting your capital."
        : isQuota
        ? "Gemini Free Quota Limit Exceeded (429 Rate Limit). Safely running standard cognitive simulation models."
        : `Gemini API Error: ${msg}`
    });
  }
});

// Configure Vite middleware in development or static serving in production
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
    console.log(`TiltCheck server operating at http://0.0.0.0:${PORT}`);
  });
}

startServer();
