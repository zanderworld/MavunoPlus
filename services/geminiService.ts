import { GoogleGenAI, Type, Chat } from "@google/genai";
import { MAVUNO_PLUS_SYSTEM_INSTRUCTION } from '../constants';
import { WeatherForecast, CropDiagnosis, MarketAdvice, LoanOffer, PestPrediction, PlantingAdvice, LearningGuide } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const model = 'gemini-2.5-flash';

// Utility to safely parse JSON from Gemini response
function parseGeminiJson<T,>(text: string, fallback: T): T {
    try {
        const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleanedText) as T;
    } catch (error) {
        console.error("Failed to parse Gemini JSON response:", error);
        console.error("Original text:", text);
        return fallback;
    }
}

export function startFarmingChat(): Chat {
    return ai.chats.create({
        model,
        config: {
            systemInstruction: MAVUNO_PLUS_SYSTEM_INSTRUCTION
        }
    });
}


export async function getWeatherAdvice(region: string): Promise<WeatherForecast> {
    const prompt = `
        Analyze the simulated weather history for '${region}' and provide a forecast for the next 2-3 days.
        - Focus on rain, drought, flood, or storms.
        - Recommend one clear, low-cost action the farmer should take.
        - Simulated Data Context: Assume '${region}' has a pattern of unpredictable short rains followed by dry spells.
    `;

    const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
            systemInstruction: MAVUNO_PLUS_SYSTEM_INSTRUCTION,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    forecast: {
                        type: Type.OBJECT,
                        properties: {
                            en: { type: Type.STRING },
                            sw: { type: Type.STRING },
                            fr: { type: Type.STRING },
                        },
                        required: ["en", "sw", "fr"]
                    },
                    action: {
                        type: Type.OBJECT,
                        properties: {
                            en: { type: Type.STRING },
                            sw: { type: Type.STRING },
                            fr: { type: Type.STRING },
                        },
                        required: ["en", "sw", "fr"]
                    }
                },
                required: ["forecast", "action"]
            }
        }
    });

    return parseGeminiJson(response.text, {
        forecast: { en: "Could not get forecast.", sw: "Imeshindwa kupata utabiri.", fr: "Impossible d'obtenir les prévisions." },
        action: { en: "Please try again later.", sw: "Tafadhali jaribu tena baadae.", fr: "Veuillez réessayer plus tard." }
    });
}

export async function getPestPrediction(region: string): Promise<PestPrediction> {
    const prompt = `
        Based on simulated historical pest data and current weather for '${region}', predict the most likely pest outbreak risk for the next week.
        - Common pests in this region are Fall Armyworm, Aphids, and Maize Stalk Borer.
        - Provide a risk level ('low', 'medium', or 'high'), the pest name, and one brief, actionable prevention tip.
        - Also provide a simulated risk history for the last 4 weeks (e.g., 'Week -4', 'Week -3', etc.) with a risk score from 0-100 for a chart.
    `;
    const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
            systemInstruction: MAVUNO_PLUS_SYSTEM_INSTRUCTION,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    riskLevel: { type: Type.STRING, enum: ['low', 'medium', 'high'] },
                    pestName: { type: Type.STRING },
                    preventionTip: {
                        type: Type.OBJECT,
                        properties: { en: { type: Type.STRING }, sw: { type: Type.STRING }, fr: { type: Type.STRING } },
                        required: ['en', 'sw', 'fr']
                    },
                    history: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: { week: { type: Type.STRING }, risk: { type: Type.NUMBER } },
                            required: ['week', 'risk']
                        }
                    }
                },
                required: ['riskLevel', 'pestName', 'preventionTip', 'history']
            }
        }
    });
    return parseGeminiJson(response.text, {
        riskLevel: 'low', pestName: 'Unknown',
        preventionTip: { en: 'Monitor crops regularly.', sw: 'Fuatilia mazao mara kwa mara.', fr: 'Surveillez régulièrement les cultures.' },
        history: []
    });
}

export async function getPlantingAdvice(crop: string, region: string): Promise<PlantingAdvice> {
    const prompt = `
        Based on simulated weather forecasts and soil moisture data for '${region}', what is the optimal planting time for '${crop}'?
        - Provide a clear recommendation (e.g., 'Plant now', 'Wait 1-2 weeks').
        - Give a brief reason for the advice (e.g., 'Upcoming rains provide ideal moisture').
    `;
    const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
            systemInstruction: MAVUNO_PLUS_SYSTEM_INSTRUCTION,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    recommendation: { type: Type.OBJECT, properties: { en: { type: Type.STRING }, sw: { type: Type.STRING }, fr: { type: Type.STRING } }, required: ['en', 'sw', 'fr'] },
                    reason: { type: Type.OBJECT, properties: { en: { type: Type.STRING }, sw: { type: Type.STRING }, fr: { type: Type.STRING } }, required: ['en', 'sw', 'fr'] }
                },
                required: ['recommendation', 'reason']
            }
        }
    });
    return parseGeminiJson(response.text, {
        recommendation: { en: 'Could not determine planting time.', sw: 'Wakati wa kupanda haujulikani.', fr: 'Impossible de déterminer le moment de la plantation.' },
        reason: { en: 'Please consult local experts.', sw: 'Tafadhali wasiliana na wataalam wa eneo lako.', fr: 'Veuillez consulter des experts locaux.' }
    });
}


export async function diagnoseCrop(base64Image: string | null, mimeType: string | null, symptomDescription: string | null): Promise<CropDiagnosis> {
    const parts: any[] = [];
    let promptText = "Diagnose the issue with this crop. ";

    if (base64Image && mimeType) {
        parts.push({ inlineData: { data: base64Image, mimeType } });
        promptText += "Analyze the image. ";
    } else if (symptomDescription) {
        promptText += `Analyze the following description from a farmer: "${symptomDescription}". `;
    } else {
        throw new Error("Either an image or a description must be provided.");
    }
    
    promptText += "Identify the likely disease/problem. Provide a confidence score (0.0 to 1.0), a detailed description of the disease, its common cause, methods for future prevention, and two immediate, low-cost actions. If confidence is low, state it.";
    parts.push({ text: promptText });


    const response = await ai.models.generateContent({
        model,
        contents: { parts },
        config: {
            systemInstruction: MAVUNO_PLUS_SYSTEM_INSTRUCTION,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    disease: { type: Type.STRING },
                    confidence: { type: Type.NUMBER },
                    description: { type: Type.STRING },
                    cause: { type: Type.STRING },
                    prevention: { type: Type.STRING },
                    actions: { type: Type.ARRAY, items: { type: Type.STRING } },
                    multilingual: {
                        type: Type.OBJECT,
                        properties: {
                            disease: { type: Type.OBJECT, properties: { en: { type: Type.STRING }, sw: { type: Type.STRING }, fr: { type: Type.STRING } }, required: ['en', 'sw', 'fr'] },
                            description: { type: Type.OBJECT, properties: { en: { type: Type.STRING }, sw: { type: Type.STRING }, fr: { type: Type.STRING } }, required: ['en', 'sw', 'fr'] },
                            cause: { type: Type.OBJECT, properties: { en: { type: Type.STRING }, sw: { type: Type.STRING }, fr: { type: Type.STRING } }, required: ['en', 'sw', 'fr'] },
                            prevention: { type: Type.OBJECT, properties: { en: { type: Type.STRING }, sw: { type: Type.STRING }, fr: { type: Type.STRING } }, required: ['en', 'sw', 'fr'] },
                            actions: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { en: { type: Type.STRING }, sw: { type: Type.STRING }, fr: { type: Type.STRING } }, required: ['en', 'sw', 'fr'] } }
                        },
                        required: ['disease', 'description', 'cause', 'prevention', 'actions']
                    }
                },
                 required: ['disease', 'confidence', 'description', 'cause', 'prevention', 'actions', 'multilingual']
            }
        }
    });
    
    return parseGeminiJson(response.text, {
        disease: "Unknown", confidence: 0, description: "Could not determine description.", cause: "Could not determine cause.", prevention: "Could not determine prevention methods.", actions: ["Consult a local agent.", "Isolate the plant."],
        multilingual: {
            disease: { en: 'Unknown', sw: 'Haijulikani', fr: 'Inconnu' },
            description: { en: 'Could not determine description.', sw: 'Maelezo hayakupatikana.', fr: 'La description n\'a pas pu être déterminée.' },
            cause: { en: 'Could not determine cause.', sw: 'Sababu haijulikani.', fr: 'La cause n\'a pas pu être déterminée.' },
            prevention: { en: 'Could not determine prevention methods.', sw: 'Njia za kuzuia hazijulikani.', fr: 'Les méthodes de prévention n\'ont pas pu être déterminées.' },
            actions: [
                { en: 'Consult a local agent.', sw: 'Wasiliana na afisa wa kilimo.', fr: 'Consultez un agent local.' },
                { en: 'Isolate the plant.', sw: 'Tenga mmea.', fr: 'Isolez la plante.' }
            ]
        }
    });
}


export async function getMarketAdvice(crop: string, region: string): Promise<MarketAdvice> {
    const prompt = `
        Act as a market analyst for African agriculture.
        Analyze the current market for '${crop}' across major African regions (e.g., East, West, Southern).
        - Provide a concise summary of the overall market sentiment and any notable trends.
        - For a farmer in '${region}', East Africa, recommend whether to 'sell' now, 'store' for a better price, or 'aggregate' with other farmers based on the broader trends.
        - If aggregation is a good idea, generate a plausible "Collective Opportunity" notification about a cooperative or buyer.
        - Provide an estimated price change percentage for the '${region}' market over the next 2 weeks.
        - Spoilage risk for '${crop}' is medium if not stored properly.
        - Generate plausible daily price data for the last 14 days for the '${region}' market for a chart.
    `;

    const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
            systemInstruction: MAVUNO_PLUS_SYSTEM_INSTRUCTION,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    recommendation: { type: Type.STRING, enum: ['sell', 'store', 'aggregate'] },
                    price_change_percentage: { type: Type.NUMBER },
                    spoilage_risk: { type: Type.STRING, enum: ['low', 'medium', 'high'] },
                    market_summary: { type: Type.STRING },
                    collective_opportunity: { 
                        type: Type.OBJECT, 
                        properties: { en: { type: Type.STRING }, sw: { type: Type.STRING }, fr: { type: Type.STRING } },
                        required: ['en', 'sw', 'fr']
                    },
                    multilingual: {
                        type: Type.OBJECT,
                        properties: {
                            recommendation: { type: Type.OBJECT, properties: { en: { type: Type.STRING }, sw: { type: Type.STRING }, fr: { type: Type.STRING } }, required: ['en', 'sw', 'fr'] },
                            explanation: { type: Type.OBJECT, properties: { en: { type: Type.STRING }, sw: { type: Type.STRING }, fr: { type: Type.STRING } }, required: ['en', 'sw', 'fr'] },
                            market_summary: { type: Type.OBJECT, properties: { en: { type: Type.STRING }, sw: { type: Type.STRING }, fr: { type: Type.STRING } }, required: ['en', 'sw', 'fr'] }
                        },
                        required: ['recommendation', 'explanation', 'market_summary']
                    },
                    price_history: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                date: { type: Type.STRING },
                                price: { type: Type.NUMBER }
                            },
                             required: ['date', 'price']
                        }
                    }
                },
                required: ['recommendation', 'price_change_percentage', 'spoilage_risk', 'market_summary', 'multilingual', 'price_history']
            }
        }
    });
    
    return parseGeminiJson(response.text, {
        recommendation: 'store', price_change_percentage: 0, spoilage_risk: 'medium', market_summary: "Could not retrieve market summary.",
        multilingual: {
            recommendation: { en: 'Error', sw: 'Hitilafu', fr: 'Erreur' },
            explanation: { en: 'Could not get advice.', sw: 'Imeshindwa kupata ushauri.', fr: 'Impossible d\'obtenir des conseils.' },
            market_summary: { en: 'Could not retrieve market summary.', sw: 'Imeshindwa kupata muhtasari wa soko.', fr: 'Impossible de récupérer le résumé du marché.' }
        },
        price_history: []
    });
}


export async function getLoanOffer(farmerId: string): Promise<LoanOffer> {
    const prompt = `
      Act as a financial advisor for a smallholder farmer.
      Based on simulated data for farmer ID '${farmerId}' (good yield history, first-time borrower):
      - Determine if they qualify for a small, safe loan.
      - If they qualify, generate the loan amount (KSh), term (days), and a simple repayment plan.
      - CRITICAL: Provide a short paragraph of financial advice. Explain how this loan could be used effectively (e.g., buying quality seeds/fertilizer) and the long-term benefits of timely repayment (e.g., building a credit history for larger future loans).
    `;
    const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
            systemInstruction: MAVUNO_PLUS_SYSTEM_INSTRUCTION,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    qualifies: { type: Type.BOOLEAN },
                    amount_ksh: { type: Type.NUMBER },
                    term_days: { type: Type.NUMBER },
                    repayment_plan: { type: Type.STRING },
                    advice: { type: Type.STRING },
                    multilingual: {
                        type: Type.OBJECT,
                        properties: {
                            offer: { type: Type.OBJECT, properties: { en: { type: Type.STRING }, sw: { type: Type.STRING }, fr: { type: Type.STRING } }, required: ['en', 'sw', 'fr'] },
                            repayment: { type: Type.OBJECT, properties: { en: { type: Type.STRING }, sw: { type: Type.STRING }, fr: { type: Type.STRING } }, required: ['en', 'sw', 'fr'] },
                            advice: { type: Type.OBJECT, properties: { en: { type: Type.STRING }, sw: { type: Type.STRING }, fr: { type: Type.STRING } }, required: ['en', 'sw', 'fr'] }
                        },
                        required: ['offer', 'repayment', 'advice']
                    }
                },
                required: ['qualifies', 'amount_ksh', 'term_days', 'repayment_plan', 'advice', 'multilingual']
            }
        }
    });

    return parseGeminiJson(response.text, {
        qualifies: false, amount_ksh: 0, term_days: 0, repayment_plan: "", advice: "",
        multilingual: {
            offer: { en: 'Unable to process loan offer.', sw: 'Imeshindwa kuchakata ofa ya mkopo.', fr: 'Impossible de traiter l\'offre de prêt.' },
            repayment: { en: 'Please try again later.', sw: 'Tafadhali jaribu tena baadae.', fr: 'Veuillez réessayer plus tard.' },
            advice: { en: 'Could not retrieve financial advice.', sw: 'Imeshindwa kupata ushauri wa kifedha.', fr: 'Impossible de récupérer des conseils financiers.' }
        }
    });
}


export async function getLearningGuide(topic: string): Promise<LearningGuide> {
    const prompt = `
        Generate a concise learning guide for a smallholder farmer on the topic of '${topic}'.
        - Provide 3-4 short, actionable tips in a list.
        - Each tip should be easy to understand and implement with low-cost methods.
    `;
    const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
            systemInstruction: MAVUNO_PLUS_SYSTEM_INSTRUCTION,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    topic: { type: Type.STRING },
                    guide: { 
                        type: Type.ARRAY, 
                        items: { 
                            type: Type.OBJECT,
                            properties: { en: { type: Type.STRING }, sw: { type: Type.STRING }, fr: { type: Type.STRING } },
                            required: ['en', 'sw', 'fr']
                        }
                    }
                },
                required: ['topic', 'guide']
            }
        }
    });
    return parseGeminiJson(response.text, {
        topic,
        guide: [{ en: 'Could not load guide.', sw: 'Imeshindwa kupakia mwongozo.', fr: 'Impossible de charger le guide.' }]
    });
}