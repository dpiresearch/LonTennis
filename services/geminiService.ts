import { GoogleGenAI, Type } from "@google/genai";
import { SYSTEM_INSTRUCTION, ANALYSIS_SCHEMA } from "../constants";
import { TennisAnalysis } from "../types";

/**
 * STEP 1: The Scout Agent
 * Purpose: Definitively identify Match Type, Players, and Context using Metadata + Search.
 */
async function detectMatchProfile(content: { videoBase64?: string; mimeType?: string; youtubeUrl?: string }): Promise<{ gameType: string, cameraPerspective: string, isEdited: boolean, context: string, sources?: any[] }> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  
  const parts: any[] = [];
  let model = 'gemini-3-flash-preview'; // Default for Search/Text tasks

  if (content.youtubeUrl) {
    // We specifically ask the model to search for the video title and description
    parts.push({ 
      text: `ACT AS A MATCH SCOUT. 
      Target Video: ${content.youtubeUrl}
      
      TASK: 
      1. Use Google Search to find the EXACT title and description of this YouTube video.
      2. Identify the match format: Singles, Doubles, or Mixed Doubles. 
      3. Look for technical keywords: 'SwingVision', 'Edited', 'Highlights', 'Point-by-point'.
      4. Look for names of players mentioned in the title to confirm player count.
      
      Be extremely literal. If the title says 'Mixed Doubles', it is Doubles. If it says 'Pro Singles', it is Singles.` 
    });
  } else if (content.videoBase64) {
    // Upgrade to Pro for high-fidelity visual player counting
    model = 'gemini-3-pro-preview';
    parts.push({ inlineData: { data: content.videoBase64, mimeType: content.mimeType! } });
    parts.push({ 
      text: `ACT AS A MATCH SCOUT. 
      Your goal is to identify the GAME TYPE and CAMERA PERSPECTIVE.
      
      1. GAME TYPE: Count every unique person on court across the whole clip.
         - 4 Players = DOUBLES. (Look for net partners).
         - 2 Players = SINGLES.
      2. PERSPECTIVE: Identify if the camera is:
         - "High Fence / Baseline"
         - "Court Level"
         - "Side View"
         - "Front View"
      ` 
    });
  }

  const response = await ai.models.generateContent({
    model: model,
    contents: { parts },
    config: {
      tools: content.youtubeUrl ? [{ googleSearch: {} }] : [], // Only use tools for YouTube text search
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          gameType: { type: Type.STRING, enum: ["Singles", "Doubles", "Practice"] },
          cameraPerspective: { type: Type.STRING },
          isEdited: { type: Type.BOOLEAN },
          context: { type: Type.STRING, description: "A summary of why this classification was chosen." }
        },
        required: ["gameType", "cameraPerspective", "isEdited", "context"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("Scout Agent failed to identify match profile.");
  
  const result = JSON.parse(text);
  const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  
  return { ...result, sources };
}

/**
 * MAIN WORKFLOW
 */
export async function analyzeTennisContent(
  content: { videoBase64?: string; mimeType?: string; youtubeUrl?: string },
  onProgress?: (msg: string) => void
): Promise<TennisAnalysis> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

  // 1. Scouting Phase
  if (onProgress) onProgress("Agent 1 (Scout): Scanning court geometry and player count...");
  const profile = await detectMatchProfile(content);
  
  const detectionMsg = `Verified: ${profile.gameType} | View: ${profile.cameraPerspective}`;
  if (onProgress) onProgress(detectionMsg);

  // 2. Coaching Phase
  if (onProgress) onProgress(`Agent 2 (Coach): Using Thinking Model to analyze mechanics...`);
  
  const parts: any[] = [];
  if (content.videoBase64) {
    parts.push({ inlineData: { data: content.videoBase64, mimeType: content.mimeType! } });
  }
  
  const coachPrompt = `
    MATCH PROFILE:
    - Format: ${profile.gameType}
    - Perspective: ${profile.cameraPerspective}
    - Style: ${profile.isEdited ? 'Edited (SwingVision)' : 'Raw'}

    INSTRUCTIONS:
    1. STROKE IDENTIFICATION (MANDATORY):
       - **Backhand Check**: Look specifically at the *Follow-Through* and *Contact Point*.
         - **Double-Handed Backhand**: Two hands on the grip at contact. Arms wrap around the neck/shoulder in the finish.
         - **Single-Handed Backhand**: ONE hand on the grip at contact. Non-dominant arm extends BACKWARD (away from racquet) like wings spreading.
       - BE EXACT. Do not misidentify this. Analyze the grip at impact frame-by-frame.

    2. ANALYSIS:
       - Identify the players' strokes and tactics.
       - Critique their technique (preparation, contact, follow-through) and suggest improvements. 
    
    ${content.youtubeUrl ? `Source Video: ${content.youtubeUrl}` : ''}
  `;
  
  parts.push({ text: coachPrompt });

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview', // Required for Thinking Config
    contents: { parts },
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      thinkingConfig: { thinkingBudget: 32768 }, // Set to maximum budget for deep reasoning
      responseMimeType: "application/json",
      responseSchema: ANALYSIS_SCHEMA as any,
    },
  });

  const text = response.text;
  if (!text) throw new Error("Coach Agent failed to generate analysis.");
  return JSON.parse(text) as TennisAnalysis;
}

export async function generateTennisVisualAid(prompt: string): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { text: `Technical tennis coaching diagram: ${prompt}. Minimalist, high contrast, white background. Show trajectory and biomechanics.` }
      ]
    },
    config: {
      imageConfig: { aspectRatio: "16:9" }
    }
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
  }
  throw new Error("Visual aid generation failed.");
}