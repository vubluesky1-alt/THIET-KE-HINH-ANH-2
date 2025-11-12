
import { GoogleGenAI, Modality } from "@google/genai";
import { DesignBrief, InspirationImage } from '../types';

const MODEL_NAME = 'gemini-2.5-flash-image';

function getAiClient() {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set");
    }
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
}

function buildBasePrompt(brief: DesignBrief): string {
  let prompt = `Act as a professional creative director. Generate a graphic design concept based on the following brief:\n`;
  prompt += `- Brand: ${brief.brand}\n`;
  prompt += `- Target Audience: ${brief.targetAudience.age} year old ${brief.targetAudience.gender}s in a ${brief.targetAudience.location} area.\n`;
  prompt += `- Design Style: ${brief.designStyle}\n`;
  prompt += `- Design Type: ${brief.designType}\n`;

  if (brief.designType === '2D') {
    prompt += `- 2D Details: A ${brief.designDetails2D.type} with dimensions ${brief.designDetails2D.size} and shape ${brief.designDetails2D.shape}.\n`;
  } else {
    const componentMap: { [key: string]: string } = {
        backdrop: 'Backdrop',
        standee: 'Standee',
        tvShelf: 'Kệ TV',
        games: 'Games',
        displayShelf: 'Kệ trưng bày',
    };
    
    const selectedComponents = Object.entries(brief.designDetails3D.components)
      .filter(([, isSelected]) => isSelected)
      .map(([key]) => componentMap[key] || null)
      .filter(Boolean)
      .join(', ');
      
    const componentsString = brief.designDetails3D.components.other && brief.designDetails3D.otherComponents
        ? [selectedComponents, brief.designDetails3D.otherComponents].filter(Boolean).join(', ')
        : selectedComponents;

    prompt += `- 3D Details: A ${brief.designDetails3D.type} with dimensions length: ${brief.designDetails3D.length}m, width: ${brief.designDetails3D.width}m, height: ${brief.designDetails3D.height}m, depth: ${brief.designDetails3D.depth}m, and shape ${brief.designDetails3D.shape}, including these components: ${componentsString}.\n`;
  }
  
  if (brief.inspirationImages.length > 0) {
    prompt += `The design should draw inspiration from the ${brief.inspirationImages.length} provided image(s) regarding typo, tone and mood, and colors.\n`;
  }

  prompt += `The design should be visually stunning, modern, and perfectly aligned with the target audience.`;
  return prompt;
}

const generateImageFromPrompt = async (prompt: string, inspirationImages: InspirationImage[]) => {
    const ai = getAiClient();
    const parts: any[] = [];

    if (inspirationImages.length > 0) {
        const imageParts = inspirationImages.map(img => ({
            inlineData: {
                data: img.base64,
                mimeType: img.mimeType,
            }
        }));
        parts.push(...imageParts);
    }
    parts.push({ text: prompt });

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: { parts: parts },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        const base64ImageBytes: string = part.inlineData.data;
        return `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
      }
    }
    throw new Error("No image generated from prompt.");
};

export const generateDesignOptions = async (brief: DesignBrief): Promise<{imageUrl: string, prompt: string}[]> => {
  const basePrompt = buildBasePrompt(brief);
  const promptVariations = [
    `${basePrompt} Option 1: Create a bold, vibrant design with high contrast colors.`,
    `${basePrompt} Option 2: Create a minimalist, elegant design using a clean layout and a muted color palette.`,
    `${basePrompt} Option 3: Create a retro-inspired, nostalgic design with vintage typography and textures.`,
    `${basePrompt} Option 4: Create a futuristic, abstract design with geometric shapes and gradient colors.`,
    `${basePrompt} Option 5: Create a playful, illustrative design with hand-drawn elements and cheerful colors.`
  ];

  const generationPromises = promptVariations.map(prompt => 
    generateImageFromPrompt(prompt, brief.inspirationImages).then(imageUrl => ({imageUrl, prompt}))
  );

  return Promise.all(generationPromises);
};

export const refineImage = async (
    originalImage: InspirationImage, 
    refinementPrompt: string,
    referenceImage: InspirationImage | null
): Promise<string> => {
    const ai = getAiClient();
    
    let promptText = 'Refine the first image.';
    if (refinementPrompt) { 
        promptText = `Edit the first image based on this instruction: "${refinementPrompt}".`;
    } 
    
    if (referenceImage) {
        if(refinementPrompt){
            promptText += ` Also use the second provided image as a reference for style, color, or content.`;
        } else {
            promptText = `Edit the first image using the second provided image as a reference for style, color, or content.`;
        }
    }
    promptText += ` Output only the edited image.`;

    const parts: any[] = [
        {
            inlineData: {
                data: originalImage.base64,
                mimeType: originalImage.mimeType,
            },
        }
    ];

    if (referenceImage) {
        parts.push({
            inlineData: {
                data: referenceImage.base64,
                mimeType: referenceImage.mimeType,
            },
        });
    }

    parts.push({ text: promptText });

    const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: { parts: parts },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
            const base64ImageBytes: string = part.inlineData.data;
            return `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
        }
    }
    throw new Error("Could not refine image.");
};
