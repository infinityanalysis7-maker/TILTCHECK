import type { VercelRequest, VercelResponse } from '@vercel/node';
import { ai, isGeminiBlocked, handleGeminiError, fallbackReady, Type } from './lib';

export default async function handler(request: VercelRequest, response: VercelResponse) {
  if (request.method !== 'POST') {
    response.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const { profile, morningCheck } = request.body;
  if (!profile || !morningCheck) {
    response.status(400).json({ error: 'profile and morningCheck are required' });
    return;
  }

  if (!ai || isGeminiBlocked) {
    response.status(200).json(fallbackReady(profile, morningCheck));
    return;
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

    const result = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: `You are Dr. Elizabeth Thorne, an elite trading psychologist. Your tone is calm, direct, and completely objective. Avoid marketing buzzwords, motivational clichés, and promotional hype. Provide crisp, clean, actionable, and specific advice based on the metrics provided.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            advisory: { type: Type.STRING },
            customGuidelines: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ['advisory', 'customGuidelines']
        }
      }
    });

    const text = result.text;
    if (text) {
      const parsed = JSON.parse(text);
      response.status(200).json({ ...parsed, source: 'gemini' });
      return;
    }

    response.status(200).json({ ...fallbackReady(profile, morningCheck), errorMessage: 'Received empty response text from Gemini API.' });
  } catch (error: any) {
    const { isDenied, isQuota, msg } = handleGeminiError(error, 'ready');
    response.status(200).json({
      ...fallbackReady(profile, morningCheck),
      errorMessage: isDenied
        ? 'Offline Adaptive Guardrail Mode Active. Dr. Elizabeth Thorne\'s cognitive model is protecting your capital.'
        : isQuota
          ? 'Gemini Free Quota Limit Exceeded (429 Rate Limit). Safely running standard cognitive simulation models.'
          : `Gemini API Error: ${msg}`
    });
  }
}
