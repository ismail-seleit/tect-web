import { GoogleGenAI, Type } from "@google/genai";

// Vercel Serverless Function Proxy
export default async function handler(req: any, res: any) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    const { functionName, args } = req.body;
    const apiKey = process.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;

    if (!apiKey) {
        return res.status(500).json({ error: 'GEMINI_API_KEY environment variable is not configured on the server.' });
    }

    try {
        const ai = new GoogleGenAI({ apiKey });
        const MODEL_ID = "gemini-3-flash-preview";

        // Reconstruct the logic based on the requested function
        if (functionName === 'analyzeStyleImage') {
            const { base64Image } = args;
            const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");

            const response = await ai.models.generateContent({
                model: MODEL_ID,
                contents: {
                    parts: [
                        { inlineData: { mimeType: "image/png", data: cleanBase64 } },
                        { text: "Analyze the style of this image." },
                    ],
                },
                config: {
                    systemInstruction: args.systemInstruction, // Pass these from client to avoid duplicating large strings
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            styleDescription: { type: Type.STRING },
                        },
                        required: ["styleDescription"],
                    },
                },
            });
            return res.status(200).json(JSON.parse(response.text));

        } else if (functionName === 'analyzeGeometryImage') {
            const { base64Image } = args;
            const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");

            const response = await ai.models.generateContent({
                model: MODEL_ID,
                contents: {
                    parts: [
                        { inlineData: { mimeType: "image/png", data: cleanBase64 } },
                        { text: "Analyze this architecture geometry." },
                    ],
                },
                config: {
                    systemInstruction: args.systemInstruction,
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            tier: { type: Type.STRING, enum: ["TIER 0", "TIER 1", "TIER 2", "TIER 3", "TIER 4"] },
                            summary: { type: Type.STRING },
                        },
                        required: ["tier", "summary"],
                    },
                },
            });
            return res.status(200).json(JSON.parse(response.text));

        } else if (functionName === 'analyzeTextConcept') {
            const { conceptText } = args;
            const response = await ai.models.generateContent({
                model: MODEL_ID,
                contents: {
                    parts: [
                        { text: `User Concept Description: "${conceptText}"` },
                    ],
                },
                config: {
                    systemInstruction: args.systemInstruction,
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            tier: { type: Type.STRING, enum: ["TEXT_CONCEPT"] },
                            summary: { type: Type.STRING },
                        },
                        required: ["tier", "summary"],
                    },
                },
            });
            return res.status(200).json(JSON.parse(response.text));

        } else if (functionName === 'generateArchitecturalDirections') {
            const { parts } = args;
            const response = await ai.models.generateContent({
                model: MODEL_ID,
                contents: { parts },
                config: {
                    systemInstruction: args.systemInstruction,
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            directions: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        id: { type: Type.STRING },
                                        title: { type: Type.STRING },
                                        description: { type: Type.STRING },
                                    },
                                    required: ["id", "title", "description"],
                                },
                            },
                        },
                        required: ["directions"],
                    },
                },
            });
            return res.status(200).json(JSON.parse(response.text));

        } else if (functionName === 'generateFinalPrompt') {
            const { parts } = args;
            const response = await ai.models.generateContent({
                model: MODEL_ID,
                contents: { parts },
                config: {
                    systemInstruction: args.systemInstruction,
                    responseMimeType: "application/json",
                },
            });
            return res.status(200).json({ text: response.text });

        } else if (functionName === 'generateNextSteps') {
            const { parts } = args;
            const response = await ai.models.generateContent({
                model: MODEL_ID,
                contents: { parts },
                config: {
                    systemInstruction: args.systemInstruction,
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            directions: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        id: { type: Type.STRING },
                                        title: { type: Type.STRING },
                                        description: { type: Type.STRING },
                                    },
                                    required: ["id", "title", "description"],
                                },
                            },
                        },
                        required: ["directions"],
                    },
                },
            });
            return res.status(200).json(JSON.parse(response.text));

        } else if (functionName === 'generateEditDirections') {
            const { parts } = args;
            const response = await ai.models.generateContent({
                model: MODEL_ID,
                contents: { parts },
                config: {
                    systemInstruction: args.systemInstruction,
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            directions: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        id: { type: Type.STRING },
                                        title: { type: Type.STRING },
                                        description: { type: Type.STRING },
                                    },
                                    required: ["id", "title", "description"],
                                },
                            },
                        },
                        required: ["directions"],
                    }
                }
            });
            return res.status(200).json(JSON.parse(response.text));

        } else if (functionName === 'generateEditExecutionPrompt') {
            const { parts } = args;
            const response = await ai.models.generateContent({
                model: MODEL_ID,
                contents: { parts },
                config: {
                    systemInstruction: args.systemInstruction,
                }
            });
            return res.status(200).json({ text: response.text });
        }

        return res.status(400).json({ error: 'Unknown function name' });

    } catch (error: any) {
        console.error("Vercel Proxy Error:", error);
        return res.status(500).json({ error: error.message || 'Internal Server Error' });
    }
}
