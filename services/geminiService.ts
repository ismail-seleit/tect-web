import { GoogleGenAI, Type } from "@google/genai";
import {
  ANALYSIS_SYSTEM_PROMPT,
  CONCEPT_ANALYSIS_SYSTEM_PROMPT,
  DIRECTIONS_SYSTEM_PROMPT,
  ELITE_ARCHITECT_SYSTEM_PROMPT,
  NEXT_STEPS_SYSTEM_PROMPT,
  EDIT_DIRECTIONS_SYSTEM_PROMPT,
  EDIT_EXECUTION_SYSTEM_PROMPT,
  STYLE_ANALYSIS_SYSTEM_PROMPT
} from "../constants";
import { AnalysisResult, DirectionsResult } from "../types";

// Mutable variable for the user-provided key
let dynamicApiKey: string | null = null;

export const setGeminiApiKey = (key: string) => {
  dynamicApiKey = key;
};

// Helper to get a fresh client instance with the current environment key
const getAIClient = () => {
  const finalKey = dynamicApiKey || process.env.API_KEY || process.env.GEMINI_API_KEY;
  if (!finalKey) {
    console.warn("No API Key found! Calls to Gemini will likely fail.");
  }
  return new GoogleGenAI({ apiKey: finalKey || "" });
};

const MODEL_ID = "gemini-3-flash-preview";

/**
 * Step 1C: Analyze Style Image (Optional)
 * Returns a text description of the style to use as context instead of the image.
 */
export const analyzeStyleImage = async (base64Image: string): Promise<{ styleDescription: string }> => {
  try {
    const response = await fetch('/api/proxy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        functionName: 'analyzeStyleImage',
        args: {
          base64Image,
          systemInstruction: STYLE_ANALYSIS_SYSTEM_PROMPT
        }
      })
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Proxy error: ${response.status} ${text}`);
    }

    const data = await response.json();
    return data as { styleDescription: string };
  } catch (error) {
    console.error("Gemini Style Analysis Error:", error);
    throw error;
  }
};

/**
 * Step 1A: Analyze Geometry Image
 * Returns Tier and Summary.
 */
export const analyzeGeometryImage = async (base64Image: string): Promise<AnalysisResult> => {
  try {
    const response = await fetch('/api/proxy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        functionName: 'analyzeGeometryImage',
        args: {
          base64Image,
          systemInstruction: ANALYSIS_SYSTEM_PROMPT
        }
      })
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Proxy error: ${response.status} ${text}`);
    }

    const data = await response.json();
    return data as AnalysisResult;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};

/**
 * Step 1B: Analyze Text Concept
 * Returns "TEXT_CONCEPT" Tier and Summary.
 */
export const analyzeTextConcept = async (conceptText: string): Promise<AnalysisResult> => {
  try {
    const response = await fetch('/api/proxy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        functionName: 'analyzeTextConcept',
        args: {
          conceptText,
          systemInstruction: CONCEPT_ANALYSIS_SYSTEM_PROMPT
        }
      })
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Proxy error: ${response.status} ${text}`);
    }

    const data = await response.json();
    return data as AnalysisResult;
  } catch (error) {
    console.error("Gemini Concept Analysis Error:", error);
    throw error;
  }
};

/**
 * Step 2: Generate Directions
 * Uses Geometry (Image or Text) + User Context (Text or Image).
 */
export const generateArchitecturalDirections = async (
  geometryInput: { type: 'image' | 'text', content: string },
  userContext: { type: 'text' | 'image', content: string }
): Promise<DirectionsResult> => {

  const parts: any[] = [];

  // Handle Input 1 (Geometry)
  if (geometryInput.type === 'image') {
    const cleanGeometryBase64 = geometryInput.content.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");
    parts.push({ inlineData: { mimeType: "image/png", data: cleanGeometryBase64 } });
  } else {
    parts.push({ text: `INPUT 1 (GEOMETRY CONCEPT): "${geometryInput.content}"` });
  }

  // Handle Input 2 (Style)
  if (userContext.type === 'text') {
    parts.push({ text: `INPUT 2 (STYLE CONTEXT): "${userContext.content}".` });
  } else {
    const cleanStyleBase64 = userContext.content.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");
    parts.push({ text: "INPUT 2 (STYLE REFERENCE IMAGE): See next image." });
    parts.push({ inlineData: { mimeType: "image/png", data: cleanStyleBase64 } });
  }

  // Add Task Instruction
  parts.push({ text: "TASK: Propose 3 architectural directions combining Input 1 (Form) and Input 2 (Style)." });

  try {
    const response = await fetch('/api/proxy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        functionName: 'generateArchitecturalDirections',
        args: { parts, systemInstruction: DIRECTIONS_SYSTEM_PROMPT }
      })
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Proxy error: ${response.status} ${text}`);
    }

    const data = await response.json();
    return data as DirectionsResult;
  } catch (error) {
    console.error("Gemini Directions Error:", error);
    throw error;
  }
};

/**
 * Step 3: Generate Final Prompt
 */
export const generateFinalPrompt = async (
  geometryInput: { type: 'image' | 'text', content: string },
  userContext: { type: 'image' | 'text', content: string },
  selectedDirectionTitle: string,
  selectedDirectionDesc: string
): Promise<string> => {

  const parts: any[] = [];

  parts.push({
    text: `SYSTEM INSTRUCTION OVERRIDE:
    
    You have TWO inputs.
    
    INPUT 1: MASTER GEOMETRY (${geometryInput.type.toUpperCase()}).
    ${geometryInput.type === 'image'
        ? '- Lock composition and massing to this image.'
        : '- This text defines the architectural program. HALLUCINATE a specific geometry based on this. Draw inspiration from contemporary architects.'}

    INPUT 2: STYLE REFERENCE (${userContext.type.toUpperCase()}).
    - Apply the materials/mood from here onto Input 1.
    
    SELECTED DIRECTION: ${selectedDirectionTitle} - ${selectedDirectionDesc}
    
    TASK: Synthesize the final JSON prompt.`
  });

  // Add Geometry Input
  if (geometryInput.type === 'image') {
    const cleanGeometryBase64 = geometryInput.content.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");
    parts.push({ inlineData: { mimeType: "image/png", data: cleanGeometryBase64 } });
  } else {
    parts.push({ text: `INPUT 1 (GEOMETRY TEXT): ${geometryInput.content}` });
  }

  // Add Style Input
  if (userContext.type === 'image') {
    const cleanStyleBase64 = userContext.content.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");
    parts.push({ text: "INPUT 2 (STYLE IMAGE):" });
    parts.push({ inlineData: { mimeType: "image/png", data: cleanStyleBase64 } });
  } else {
    parts.push({ text: `INPUT 2 (STYLE TEXT): ${userContext.content}` });
  }

  try {
    const response = await fetch('/api/proxy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        functionName: 'generateFinalPrompt',
        args: { parts, systemInstruction: ELITE_ARCHITECT_SYSTEM_PROMPT }
      })
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Proxy error: ${response.status} ${text}`);
    }

    const data = await response.json();
    try {
      const json = JSON.parse(data.text);
      return JSON.stringify(json, null, 2);
    } catch {
      return data.text;
    }
  } catch (error) {
    console.error("Gemini Synthesis Error:", error);
    return "Error generating the final architectural brief. Please try again.";
  }
};

/**
 * Step 4: Generate Next Steps (Iterative Loop)
 */
export const generateNextSteps = async (
  geometryInput: { type: 'image' | 'text', content: string },
  previousDirection: string,
  generatedPrompt: string
): Promise<DirectionsResult> => {

  const parts: any[] = [];

  // Add Geometry Reference for context (if available)
  if (geometryInput.type === 'image') {
    const cleanGeometryBase64 = geometryInput.content.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");
    parts.push({ inlineData: { mimeType: "image/png", data: cleanGeometryBase64 } });
  } else {
    parts.push({ text: `Original Concept: "${geometryInput.content}"` });
  }

  parts.push({
    text: `CONTEXT:
        Current Architectural Brief: "${generatedPrompt}"
        
        Base Direction: "${previousDirection}"

        TASK:
        Act as a Creative Director. The current brief is good, but let's make it *exceptional*.
        Propose 3 specific editorial angles to refine this scene. 
        Focus on storytelling, specific photographic lighting, or adding necessary architectural realism (imperfections, joints, context).`
  });

  try {
    const response = await fetch('/api/proxy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        functionName: 'generateNextSteps',
        args: { parts, systemInstruction: NEXT_STEPS_SYSTEM_PROMPT }
      })
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Proxy error: ${response.status} ${text}`);
    }

    const data = await response.json();
    return data as DirectionsResult;
  } catch (error) {
    console.error("Gemini Next Steps Error:", error);
    throw error;
  }
};

/**
 * REFINEMENT FLOW: Generate Edit Directions
 */
export const generateEditDirections = async (
  renderedImageBase64: string,
  userRequest: string
): Promise<DirectionsResult> => {
  const cleanImage = renderedImageBase64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");

  try {
    const response = await fetch('/api/proxy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        functionName: 'generateEditDirections',
        args: {
          parts: [
            { inlineData: { mimeType: "image/png", data: cleanImage } },
            { text: `User Edit Request: "${userRequest}"` }
          ],
          systemInstruction: EDIT_DIRECTIONS_SYSTEM_PROMPT
        }
      })
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Proxy error: ${response.status} ${text}`);
    }

    const data = await response.json();
    return data as DirectionsResult;
  } catch (error) {
    console.error("Gemini Edit Directions Error:", error);
    throw error;
  }
};

/**
 * REFINEMENT FLOW: Generate Final Edit Prompt
 */
export const generateEditExecutionPrompt = async (
  renderedImageBase64: string,
  selectedDirectionTitle: string,
  selectedDirectionDesc: string
): Promise<string> => {
  const cleanImage = renderedImageBase64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");

  try {
    const response = await fetch('/api/proxy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        functionName: 'generateEditExecutionPrompt',
        args: {
          parts: [
            { inlineData: { mimeType: "image/png", data: cleanImage } },
            { text: `Selected Edit Strategy: ${selectedDirectionTitle} - ${selectedDirectionDesc}` }
          ],
          systemInstruction: EDIT_EXECUTION_SYSTEM_PROMPT
        }
      })
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Proxy error: ${response.status} ${text}`);
    }

    const data = await response.json();
    return data.text || "Failed to generate edit prompt.";

  } catch (error) {
    console.error("Gemini Edit Execution Error:", error);
    return "Error generating the edit prompt.";
  }
};