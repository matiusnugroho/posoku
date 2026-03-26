import { GoogleGenAI } from "@google/genai";

async function generateLogo() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3.1-flash-image-preview',
    contents: {
      parts: [
        {
          text: "A professional, modern, and minimalist logo for a health and fasting app named 'posoku'. The logo should feature a stylized flame integrated with abstract elements representing fat burning and metabolic processes, similar to a DNA helix or a flowing energy path. Use a vibrant color palette of orange, red, and deep purple. The background should be pure white. High resolution, vector style, clean lines, centered.",
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1",
        imageSize: "1K"
      }
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return part.inlineData.data;
    }
  }
  return null;
}

// This is a script to be run once to generate the logo
// In a real app, this would be part of a build process or a one-time setup
// For this environment, I'll just use the base64 data directly in the next step.
