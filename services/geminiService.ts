import { GoogleGenAI, Type, Modality } from "@google/genai";
import { SlideContent } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const slideSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            title: {
                type: Type.STRING,
                description: "The main title of the slide. Should be concise and engaging."
            },
            points: {
                type: Type.ARRAY,
                items: {
                    type: Type.STRING
                },
                description: "An array of bullet points for the slide content. Each point should be a short, informative sentence."
            },
            image_prompt: {
                type: Type.STRING,
                description: "A detailed, descriptive prompt for an AI image generator to create a visually appealing and relevant image for this slide. For example: 'A vibrant, photorealistic image of a solar panel farm at sunset.'"
            }
        },
        required: ["title", "points", "image_prompt"]
    }
};

export const generateSlidesContent = async (topic: string): Promise<SlideContent[]> => {
    try {
        const prompt = `Create a presentation about "${topic}". The presentation should include a title slide and at least 5 informative content slides.
For each slide, provide a title, bullet points, and a descriptive prompt for an AI to generate a relevant background image.
For the title slide, create a catchy title, use the 'points' array for a single subtitle or presenter credit, and write an 'image_prompt' for a compelling cover image.
For content slides, provide a clear title, 3-5 concise bullet points, and a relevant 'image_prompt'.
Ensure the entire response is a JSON object matching the provided schema, with no additional text or markdown formatting.`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: slideSchema,
            },
        });
        
        const jsonText = response.text.trim();
        const slides: any[] = JSON.parse(jsonText);
        
        if (!Array.isArray(slides) || slides.length === 0) {
            throw new Error("Invalid response from API: Expected an array of slides.");
        }

        // Validate structure to prevent rendering errors
        slides.forEach((slide, index) => {
            if (typeof slide.title !== 'string' || !Array.isArray(slide.points) || typeof slide.image_prompt !== 'string') {
                throw new Error(`Malformed data for slide ${index + 1}.`);
            }
            if(slide.points.some((p: any) => typeof p !== 'string')) {
                throw new Error(`Malformed bullet points for slide ${index + 1}.`);
            }
        });

        return slides as SlideContent[];
    } catch (error) {
        console.error("Error generating slides:", error);
        throw new Error("Failed to generate slide content from the AI model.");
    }
};

export const generateImagesForSlides = async (slides: SlideContent[]): Promise<SlideContent[]> => {
    const imagePromises = slides.map(async (slide) => {
        try {
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image',
                contents: {
                    parts: [{ text: slide.image_prompt }],
                },
                config: {
                    responseModalities: [Modality.IMAGE],
                },
            });

            for (const part of response.candidates[0].content.parts) {
                if (part.inlineData) {
                    const base64ImageBytes: string = part.inlineData.data;
                    const imageUrl = `data:image/png;base64,${base64ImageBytes}`;
                    return { ...slide, imageUrl };
                }
            }
            return slide; // Return slide without image if generation fails
        } catch (error) {
            console.error(`Error generating image for prompt "${slide.image_prompt}":`, error);
            return slide; // Return original slide on error
        }
    });

    return Promise.all(imagePromises);
};