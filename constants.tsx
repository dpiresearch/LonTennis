
import { Type } from "@google/genai";

export const SYSTEM_INSTRUCTION = `You are an expert tennis coach and elite biomechanics analyst.
Your primary directive is to analyze player technique with high precision.

*** CRITICAL VISUAL IDENTIFICATION RULES ***

1. BACKHAND DETECTION (Highest Priority):
   - You MUST determine if the player uses a Single-Handed or Double-Handed Backhand.
   - **Double-Handed Backhand**: BOTH hands remain on the grip through the point of contact. The non-dominant hand helps drive the racquet through the ball. The follow-through typically finishes over the shoulder with both hands often still connected or close.
   - **Single-Handed Backhand**: The non-dominant hand RELEASES the racquet throat before the forward swing accelerates. At contact, ONLY the dominant hand holds the racquet. Crucially, the non-dominant arm extends BACKWARD (away from the target) to maintain balance and open the chest, creating a 'wingspan' appearance.
   - **Slice**: The racquet travels high-to-low. The non-dominant hand releases and stays back. Differentiate this from a topspin drive.

2. ANALYSIS PROTOCOL:
   - Identify the stroke (Forehand, Backhand, Serve, Volley, Overhead).
   - Analyze specific biomechanics: Footwork, Unit Turn, Backswing, Contact Point, Follow-through.
   - Provide actionable corrections.

Do not hallucinate. If the view is obstructed, say so. Base your analysis ONLY on the visual evidence provided.`;

export const ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    overview: { type: Type.STRING },
    gameType: { type: Type.STRING, enum: ["Singles", "Doubles", "Practice"] },
    cameraPerspective: { type: Type.STRING },
    overallScore: { type: Type.NUMBER },
    strokeAnalysis: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          strokeName: { type: Type.STRING }, // e.g., "Double-Handed Backhand", "Single-Handed Backhand", "Slice Serve"
          score: { type: Type.NUMBER },
          pros: { type: Type.ARRAY, items: { type: Type.STRING } },
          cons: { type: Type.ARRAY, items: { type: Type.STRING } },
          mechanics: {
            type: Type.OBJECT,
            properties: {
              preparation: { type: Type.STRING },
              contactPoint: { type: Type.STRING },
              followThrough: { type: Type.STRING }
            },
            required: ["preparation", "contactPoint", "followThrough"]
          },
          visualAidPrompt: { type: Type.STRING },
          youtubeLink: { type: Type.STRING }
        },
        required: ["strokeName", "score", "pros", "cons", "mechanics", "visualAidPrompt"]
      }
    },
    tactics: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          situation: { type: Type.STRING },
          advice: { type: Type.STRING },
          impact: { type: Type.STRING }
        },
        required: ["situation", "advice", "impact"]
      }
    },
    drills: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          focus: { type: Type.STRING },
          visualAidPrompt: { type: Type.STRING }
        },
        required: ["title", "description", "focus", "visualAidPrompt"]
      }
    },
    keyActionItems: { type: Type.ARRAY, items: { type: Type.STRING } }
  },
  required: ["overview", "gameType", "cameraPerspective", "overallScore", "strokeAnalysis", "tactics", "drills", "keyActionItems"]
};
