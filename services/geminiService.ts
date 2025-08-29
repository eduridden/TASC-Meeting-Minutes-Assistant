

import { GoogleGenAI, Type } from "@google/genai";
import { getInitialPrompt, getChatInteractionPrompt, getExecutiveSummaryPrompt, getActionItemsPrompt, getQueryMinutesPrompt, getSuggestNamePrompt, getAudioSummaryTextPrompt, getProcessFileToTemplatePrompt, getGenerateTemplateFromTitlePrompt, getUpdateTemplateFromTitlePrompt, getColorPaletteFromImagePrompt } from '../constants';
import { ActionItem, MinuteDocument, User, ColorScheme } from "../types";

let apiKey: string = process.env.API_KEY as string;
let ai = new GoogleGenAI({ apiKey });

export const updateApiKey = (newKey: string) => {
    apiKey = newKey;
    ai = new GoogleGenAI({ apiKey });
};

export const validateApiKey = async (keyToTest: string): Promise<boolean> => {
    if (!keyToTest) return false;
    try {
        const testClient = new GoogleGenAI({ apiKey: keyToTest });
        const response = await testClient.models.generateContent({ model: 'gemini-2.5-flash', contents: 'test' });
        return !!response.text;
    } catch (error) {
        console.error("API Key validation failed:", error);
        return false;
    }
};


const initialResponseSchema = {
    type: Type.OBJECT,
    properties: {
        formattedDocument: { type: Type.STRING },
        modelResponse: { type: Type.STRING },
    },
    required: ["formattedDocument", "modelResponse"],
};

const interactionResponseSchema = {
    type: Type.OBJECT,
    properties: {
        intent: { type: Type.STRING, enum: ['question', 'edit'] },
        modelResponse: { type: Type.STRING },
        proposedDocument: { type: Type.STRING },
    },
    required: ["intent", "modelResponse"],
};

const actionItemsSchema = {
    type: Type.OBJECT,
    properties: {
        actionItems: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    task: { type: Type.STRING },
                    owner: { type: Type.STRING },
                    dueDate: { type: Type.STRING },
                },
                required: ["task", "owner", "dueDate"]
            }
        },
        keyDecisions: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
        },
        nextMeeting: { type: Type.STRING }
    },
    required: ["actionItems", "keyDecisions", "nextMeeting"]
};

const queryMinutesSchema = {
    type: Type.OBJECT,
    properties: {
        intent: { type: Type.STRING, enum: ['filter', 'question'] },
        documentIds: { 
            type: Type.ARRAY,
            items: { type: Type.NUMBER }
        },
        modelResponse: { type: Type.STRING },
    },
    required: ["intent", "modelResponse"],
};

const colorPaletteSchema = {
    type: Type.OBJECT,
    properties: {
        h1: { type: Type.STRING },
        h2: { type: Type.STRING },
        h3: { type: Type.STRING },
        p: { type: Type.STRING },
    },
    required: ["h1", "h2", "h3", "p"],
};


export const formatInitialMinutes = async (fileContent: string, templateContent: string): Promise<{ formattedDocument: string; modelResponse: string }> => {
    try {
        const prompt = getInitialPrompt(fileContent, templateContent);
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: initialResponseSchema,
            },
        });

        const jsonString = response.text;
        const parsed = JSON.parse(jsonString);
        return {
            formattedDocument: parsed.formattedDocument,
            modelResponse: parsed.modelResponse,
        };
    } catch (error) {
        console.error("Error formatting initial minutes:", error);
        return {
            formattedDocument: "Error: Could not process the document.",
            modelResponse: "Sorry, I encountered an error while processing your document. Please try again.",
        };
    }
};

export const processFileToTemplate = async (fileContent: string): Promise<string> => {
    try {
        const prompt = getProcessFileToTemplatePrompt(fileContent);
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Error processing file to template:", error);
        return "Sorry, I couldn't process that file into a template. Please try again or create one from scratch.";
    }
};

export const generateTemplateFromTitle = async (title: string): Promise<string> => {
    try {
        const prompt = getGenerateTemplateFromTitlePrompt(title);
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Error generating template from title:", error);
        return "Sorry, I couldn't generate a template from that title. Please try again.";
    }
};

export const updateTemplateFromTitle = async (title: string, existingContent: string): Promise<string> => {
    try {
        const prompt = getUpdateTemplateFromTitlePrompt(title, existingContent);
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Error updating template from title:", error);
        return existingContent; // Return original content on error
    }
};

export const detectColorSchemeFromImage = async (base64Image: string): Promise<ColorScheme | null> => {
    try {
        const prompt = getColorPaletteFromImagePrompt();
        // The base64 string includes the data URL prefix, e.g., "data:image/png;base64,". We need to strip it.
        const pureBase64 = base64Image.substring(base64Image.indexOf(',') + 1);

        const imagePart = {
            inlineData: {
                mimeType: 'image/png', // Assume png for simplicity, could be derived from base64 prefix
                data: pureBase64,
            },
        };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, { text: prompt }] },
            config: {
                responseMimeType: 'application/json',
                responseSchema: colorPaletteSchema,
            },
        });
        
        const jsonString = response.text;
        return JSON.parse(jsonString) as ColorScheme;

    } catch (error) {
        console.error("Error detecting color scheme from image:", error);
        return null;
    }
};


export const processChatInteraction = async (currentDocument: string, userMessage: string): Promise<{ intent: 'question' | 'edit'; modelResponse: string; proposedDocument?: string }> => {
    try {
        const prompt = getChatInteractionPrompt(currentDocument, userMessage);
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: interactionResponseSchema,
            },
        });

        const jsonString = response.text;
        const parsed = JSON.parse(jsonString);

        return {
            intent: parsed.intent,
            modelResponse: parsed.modelResponse,
            proposedDocument: parsed.proposedDocument,
        };
    } catch (error) {
        console.error("Error processing chat interaction:", error);
        return {
            intent: 'question', // Fail safe to a question
            modelResponse: "Sorry, I encountered an error. Please try your request again.",
        };
    }
};

export const generateExecutiveSummary = async (documentContent: string): Promise<string> => {
    try {
        const prompt = getExecutiveSummaryPrompt(documentContent);
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Error generating executive summary:", error);
        return "Sorry, I couldn't generate the summary. Please try again.";
    }
};

export const extractActionItems = async (documentContent: string): Promise<string> => {
    try {
        const prompt = getActionItemsPrompt(documentContent);
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: actionItemsSchema,
            }
        });
        const jsonString = response.text;
        const parsed: { actionItems: ActionItem[], keyDecisions: string[], nextMeeting: string } = JSON.parse(jsonString);
        
        // Format the structured data into a readable string
        let resultString = "";

        if (parsed.actionItems && parsed.actionItems.length > 0) {
            resultString += "<strong>Action Items:</strong>\n<ul>";
            parsed.actionItems.forEach(item => {
                resultString += `<li><strong>${item.task}</strong> (Owner: ${item.owner}, Due: ${item.dueDate})</li>`;
            });
            resultString += "</ul>\n\n";
        } else {
             resultString += "<strong>Action Items:</strong>\n<p>No specific action items were identified.</p>\n\n";
        }

        if (parsed.keyDecisions && parsed.keyDecisions.length > 0) {
            resultString += "<strong>Key Decisions:</strong>\n<ul>";
            parsed.keyDecisions.forEach(decision => {
                resultString += `<li>${decision}</li>`;
            });
            resultString += "</ul>\n\n";
        } else {
            resultString += "<strong>Key Decisions:</strong>\n<p>No specific key decisions were identified.</p>\n\n";
        }

        if (parsed.nextMeeting) {
            resultString += `<strong>Next Meeting:</strong>\n<p>${parsed.nextMeeting}</p>`;
        } else {
            resultString += "<strong>Next Meeting:</strong>\n<p>The next meeting date was not specified.</p>";
        }

        return resultString.replace(/\n/g, '<br>');

    } catch (error) {
        console.error("Error extracting action items:", error);
        return "Sorry, I couldn't extract the action items. The document might not have clear sections for them. Please try again.";
    }
};

export const suggestMinuteName = async (documentContent: string): Promise<string> => {
    try {
        const prompt = getSuggestNamePrompt(documentContent);
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text.trim().replace(/"/g, '');
    } catch (error) {
        console.error("Error suggesting minute name:", error);
        const date = new Date();
        return `Minutes - ${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
    }
};

export const queryMinutes = async (query: string, minutes: MinuteDocument[], users: User[]): Promise<{ intent: 'filter' | 'question', documentIds?: number[], modelResponse: string }> => {
    const getCreatorName = (creatorId: number) => {
        const user = users.find(u => u.id === creatorId);
        return user ? `${user.firstName} ${user.lastName}` : 'Unknown User';
    };

    const minutesSummary = minutes.map(m => ({
        id: m.id,
        name: m.name,
        createdAt: m.createdAt,
        createdBy: getCreatorName(m.creatorId),
        contentSnippet: m.originalContent.substring(0, 200) + '...'
    }));

    const prompt = getQueryMinutesPrompt(query, JSON.stringify(minutesSummary));

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: queryMinutesSchema
            }
        });
        const jsonString = response.text;
        const parsed = JSON.parse(jsonString);
        return {
            intent: parsed.intent,
            documentIds: parsed.documentIds,
            modelResponse: parsed.modelResponse
        };
    } catch (error) {
        console.error("Error querying minutes:", error);
        return {
            intent: 'question',
            modelResponse: "Sorry, I encountered an error trying to search your minutes. Please try again."
        }
    }
};

export const generateAudioSummary = async (documentContent: string): Promise<{ audioDataUrl: string }> => {
    try {
        const prompt = getAudioSummaryTextPrompt(documentContent);
        await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        
        // In a real application, you would call the Gemini Text-to-Speech API here
        // with the 'summaryText' from the response above.
        // For this simulation, we'll use a valid, audible placeholder MP3 file encoded in Base64.
        const placeholder_mp3_base64 = "SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4LjI5LjEwMAAAAAAAAAAAAAAA//uQxAAnAAAHSAAAgAAAADSAAAAEAAAGgAAAAAAAAAGde4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAExhdmY1OC4yOS4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//uQxAWMADGkAAAFpAMaQAAAEAAAFpAAAAAAAAAEde4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAExhdmY1OC4yOS4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV";

        return {
            audioDataUrl: `data:audio/mpeg;base64,${placeholder_mp3_base64}`
        };

    } catch (error) {
        console.error("Error generating audio summary:", error);
        throw new Error("Failed to generate audio summary.");
    }
};

export const transcribeAudio = async (audioFile: File): Promise<{ transcript: string; speakers: { id: string; audioSnippetBase64: string }[] }> => {
    console.log("Simulating transcription for file:", audioFile.name);

    // In a real application, you would send the audio file to the Gemini API with a prompt for transcription and speaker diarization.
    // For this simulation, we return a hardcoded, structured response.
    
    const placeholder_snippet_base64 = "data:audio/mpeg;base64," + "SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4LjI5LjEwMAAAAAAAAAAAAAAA//uQxAAnAAAHSAAAgAAAADSAAAAEAAAGgAAAAAAAAAGde4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAExhdmY1OC4yOS4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//uQxAWMADGkAAAFpAMaQAAAEAAAFpAAAAAAAAAEde4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAExhdmY1OC4yOS4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV";
    
    return new Promise(resolve => {
        setTimeout(() => {
            resolve({
                transcript: `
Speaker 1: Good morning, everyone. Let's start with the budget review.
Speaker 2: Agreed. I've reviewed the numbers, and the IT expenditure seems justified.
Speaker 1: I concur. Any objections to approving the new IT budget?
Speaker 3: None from me. The proposal is solid.
Speaker 1: Excellent. Motion passed. Next, the fundraiser.
Speaker 2: It was a great success. We exceeded our goal by 20%.
Speaker 3: Fantastic news! Let's thank the organizing committee.
`,
                speakers: [
                    { id: 'Speaker 1', audioSnippetBase64: placeholder_snippet_base64 },
                    { id: 'Speaker 2', audioSnippetBase64: placeholder_snippet_base64 },
                    { id: 'Speaker 3', audioSnippetBase64: placeholder_snippet_base64 },
                ]
            });
        }, 2000); // Simulate API call delay
    });
};