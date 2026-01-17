
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { LearnerProfile, FlashCard, QuizQuestion, GamePair } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const parseJsonResponse = <T,>(text: string, type: string): T => {
    try {
        const cleanedText = text.replace(/^```json\n?/, '').replace(/\n?```$/, '');
        return JSON.parse(cleanedText) as T;
    } catch (error) {
        console.error(`Failed to parse ${type} JSON:`, text, error);
        throw new Error(`The model returned an invalid ${type} format. Please try again.`);
    }
};

const getProfileInstruction = (profile: LearnerProfile): string => {
    switch (profile) {
        case LearnerProfile.ADHD:
            return "Adapt for a learner with ADHD. Use short, concise sentences, bullet points, and clear headings. Emphasize key terms using bold formatting (e.g., **Keyword**). Create a strong visual hierarchy to make the content easily scannable.";
        case LearnerProfile.NON_NATIVE_ENGLISH:
            return "Adapt for a non-native English speaker. Simplify vocabulary, use plain English, and avoid complex sentence structures. Provide clear, step-by-step explanations for technical concepts.";
        case LearnerProfile.ADVANCED:
            return "Adapt for an advanced learner. Provide deeper conceptual and technical explanations. Connect concepts to real-world applications and introduce related advanced topics to encourage further exploration.";
        default:
            return "";
    }
}

export const adaptContent = async (
    content: string, 
    profile: LearnerProfile, 
    question?: string
): Promise<string> => {
    const profileInstruction = getProfileInstruction(profile);
    const questionInstruction = question ? `\n\nAdditionally, the student has a question: "${question}". Based *only* on the provided text, answer this question clearly and concisely. Frame the answer at the end of the adapted content under a heading '### Answering Your Question'.` : '';
    
    const prompt = `
        You are an expert in inclusive education. Your task is to adapt the following academic/technical content for a specific learner profile. You must maintain 100% factual accuracy and not remove or distort core concepts.
        
        **Learner Profile:** ${profile}
        **Instructions:** ${profileInstruction}
        ${questionInstruction}
        
        **Original Content:**
        ---
        ${content}
        ---
        
        **Your Adapted Content (in Markdown):**
    `;

    const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
    });
    
    return response.text;
};

export const generateFlashCards = async (content: string): Promise<FlashCard[]> => {
    const prompt = `
        Based on the provided text, identify 5-8 key concepts or terms. For each one, create a flashcard. The term should be the concept itself, and the definition should be a concise, easy-to-understand explanation suitable for studying.
        
        **Content:**
        ---
        ${content}
        ---
    `;
    // Fix: Using responseSchema for reliable JSON output.
    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: { 
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        term: {
                            type: Type.STRING,
                            description: "The key concept or term.",
                        },
                        definition: {
                            type: Type.STRING,
                            description: "A concise, easy-to-understand explanation of the term."
                        }
                    },
                    required: ['term', 'definition'],
                }
            }
        }
    });

    return parseJsonResponse<FlashCard[]>(response.text, 'flashcards');
};

export const generateQuiz = async (content: string): Promise<QuizQuestion[]> => {
    const prompt = `
        Based on the provided text, generate a 5-question multiple-choice quiz to test understanding of the core concepts. Each question must have 4 options, one of which is the correct answer.
        
        **Content:**
        ---
        ${content}
        ---
    `;
    // Fix: Using responseSchema for reliable JSON output.
    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        question: {
                            type: Type.STRING,
                            description: "The quiz question.",
                        },
                        options: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                            description: "An array of 4 possible answers.",
                        },
                        correctAnswer: {
                            type: Type.STRING,
                            description: "The correct answer, which must exactly match one of the items in the 'options' array."
                        }
                    },
                    required: ['question', 'options', 'correctAnswer'],
                }
            }
        }
    });
    
    return parseJsonResponse<QuizQuestion[]>(response.text, 'quiz');
};

export const generateGame = async (content: string): Promise<GamePair[]> => {
    const prompt = `
      Based on the provided text, create a matching game with 6 pairs of items. The pairs should be a key term and its corresponding definition or a concept and a relevant example.

      **Content:**
      ---
      ${content}
      ---
    `;
    // Fix: Using responseSchema for reliable JSON output.
    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        term: {
                            type: Type.STRING,
                            description: "The key term or concept."
                        },
                        match: {
                            type: Type.STRING,
                            description: "The corresponding definition or example for the term."
                        }
                    },
                    required: ['term', 'match'],
                }
            }
        }
    });

    return parseJsonResponse<GamePair[]>(response.text, 'game');
};


export const generateImageForConcept = async (concept: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [{ text: `Create a simple, clear, minimalist icon representing the concept of '${concept}'. The style should be modern and symbolic, with a limited color palette on a dark background, suitable for an educational app.` }],
            },
        });
        
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                const base64EncodeString: string = part.inlineData.data;
                return `data:image/png;base64,${base64EncodeString}`;
            }
        }
        return 'https://picsum.photos/300/200'; // Fallback
    } catch (e) {
        console.error(`Failed to generate image for concept "${concept}"`, e);
        return 'https://picsum.photos/300/200'; // Fallback on error
    }
};
