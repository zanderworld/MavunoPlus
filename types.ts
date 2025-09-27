import React from 'react';
import { Chat } from '@google/genai';

export type TabId = 'weather' | 'crop_doctor' | 'market' | 'loans' | 'community' | 'registration' | 'alerts' | 'services';

export interface Tab {
  id: TabId;
  label: string;
  icon: React.FC<{ className?: string }>;
}

export interface Translation {
    en: string;
    sw: string;
    fr: string;
}

export interface WeatherForecast {
    forecast: Translation;
    action: Translation;
}

export interface PestPrediction {
    riskLevel: 'low' | 'medium' | 'high';
    pestName: string;
    preventionTip: Translation;
    history: { week: string; risk: number }[]; // Risk from 0-100
}

export interface PlantingAdvice {
    recommendation: Translation;
    reason: Translation;
}

export interface CropDiagnosis {
    disease: string;
    confidence: number;
    description: string;
    cause: string;
    prevention: string;
    actions: string[];
    multilingual: {
        disease: Translation;
        description: Translation;
        cause: Translation;
        prevention: Translation;
        actions: [Translation, Translation];
    }
}

export interface MarketAdvice {
    recommendation: 'sell' | 'store' | 'aggregate';
    price_change_percentage: number;
    spoilage_risk: 'low' | 'medium' | 'high';
    market_summary: string;
    collective_opportunity?: Translation;
    multilingual: {
        recommendation: Translation;
        explanation: Translation;
        market_summary: Translation;
    };
    price_history: { date: string, price: number }[];
}

export interface LoanOffer {
    qualifies: boolean;
    amount_ksh: number;
    term_days: number;
    repayment_plan: string;
    advice: string;
    multilingual: {
        offer: Translation;
        repayment: Translation;
        advice: Translation;
    }
}

export interface CommunityComment {
    author: string;
    text: string;
}

export interface CommunityTip {
    id: number;
    author: string;
    region: string;
    tip: string;
    badge?: string; // For gamification, e.g., 'Top Contributor 🏆'
    comments?: CommunityComment[];
}

export interface FarmEvaluationRequest {
    id: number;
    author: string;
    region: string;
    title: string;
    description: string;
    imageUrl?: string;
    feedback: CommunityComment[];
}


export interface LearningGuide {
    topic: string;
    guide: Translation[]; // Array of tips
}

export interface Farmer {
    name: string;
    phone: string;
    region: string;
    crop: string;
    language: 'en' | 'sw' | 'fr';
}

export interface ChatMessage {
    role: 'user' | 'model';
    text: string;
}
