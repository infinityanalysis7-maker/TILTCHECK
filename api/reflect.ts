import type { VercelRequest, VercelResponse } from '@vercel/node';
import { ai, isGeminiBlocked, handleGeminiError, fallbackReflect, Type } from './lib';

export default async function handler(request: VercelRequest, response: VercelResponse) {
  if (request.method !== 'POST') {
    response.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const { sessionLog, morningCheck } = request.body;
  if (!sessionLog) {
    response.status(400).json({ error: 'sessionLog is required' });
    return;
  }

  if (!ai || isGeminiBlocked) {
    response.status(200).json(fallbackReflect(sessionLog));
    return;
  }

  try {
    const prompt = `
    Analyze the following trading session log and provide behavioral feedback as an elite trading psychologist.

    Morning State:
    ${morningCheck ? JSON.stringify(morningCheck, null, 2) : 'No morning check logged today.'}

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

    const result = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: `You are Dr. Elizabeth Thorne, an elite trading psychologist. Your tone is calm, highly direct, empathetic but totally objective, similar to Oura, WHOOP, and Apple Health insights. Never use motivational cliché jargon. Write short, clear, and razor-sharp sentences. Focus strictly on decision quality and discipline over profit.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            decisionQualityScore: { type: Type.NUMBER },
            analysis: { type: Type.STRING },
            actionableRecommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
            prediction: { type: Type.STRING }
          },
          required: ['decisionQualityScore', 'analysis', 'actionableRecommendations', 'prediction']
        }
      }
    });

    const text = result.text;
    if (text) {
      const parsed = JSON.parse(text);
      response.status(200).json({ ...parsed, source: 'gemini' });
      return;
    }

    response.status(200).json({ ...fallbackReflect(sessionLog), errorMessage: 'Received empty response text from Gemini API.' });
  } catch (error: any) {
    const { isDenied, isQuota, msg } = handleGeminiError(error, 'reflect');
    response.status(200).json({
      ...fallbackReflect(sessionLog),
      errorMessage: isDenied
        ? 'Offline Adaptive Guardrail Mode Active. Dr. Elizabeth Thorne\'s cognitive model is protecting your capital.'
        : isQuota
          ? 'Gemini Free Quota Limit Exceeded (429 Rate Limit). Safely running standard cognitive simulation models.'
          : `Gemini API Error: ${msg}`
    });
  }
}
