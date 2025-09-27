import React, { useState, useEffect, useCallback } from 'react';
import { getMarketAdvice } from '../services/geminiService';
import { MarketAdvice } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import LanguageToggle from './LanguageToggle';
import { SellIcon } from './icons/SellIcon';
import { StoreIcon } from './icons/StoreIcon';
import { AggregateIcon } from './icons/AggregateIcon';
import { UsersIcon } from './icons/UsersIcon';


const MarketTab: React.FC = () => {
    const [crop, setCrop] = useState('Maize');
    const [region, setRegion] = useState('Eldoret');
    const [advice, setAdvice] = useState<MarketAdvice | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [lang, setLang] = useState<'en' | 'sw' | 'fr'>('en');

    const fetchMarketData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await getMarketAdvice(crop, region);
            setAdvice(result);
        } catch (e) {
            setError('Failed to fetch market advice.');
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, [crop, region]);

    useEffect(() => {
        fetchMarketData();
    }, [fetchMarketData]);
    
    const renderRecommendationIcon = () => {
        if (!advice) return null;
        switch(advice.recommendation) {
            case 'sell': return <SellIcon className="w-12 h-12 text-red-500" />;
            case 'store': return <StoreIcon className="w-12 h-12 text-blue-500" />;
            case 'aggregate': return <AggregateIcon className="w-12 h-12 text-yellow-500" />;
            default: return null;
        }
    };
    
    const formattedPriceHistory = advice?.price_history.map(item => ({
        ...item,
        date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    })) ?? [];

    return (
        <div className="p-4 bg-sky-50 min-h-full">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Market Watch</h2>
            <div className="flex gap-4 mb-4">
                <div className="flex-1">
                    <label htmlFor="crop" className="block text-sm font-medium text-gray-700 mb-1">Crop:</label>
                    <select id="crop" value={crop} onChange={(e) => setCrop(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md shadow-sm">
                        <option>Maize</option>
                        <option>Beans</option>
                        <option>Potatoes</option>
                    </select>
                </div>
                <div className="flex-1">
                    <label htmlFor="market-region" className="block text-sm font-medium text-gray-700 mb-1">Market:</label>
                    <select id="market-region" value={region} onChange={(e) => setRegion(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md shadow-sm">
                        <option>Eldoret</option>
                        <option>Kisumu</option>
                        <option>Nairobi</option>
                    </select>
                </div>
            </div>

            {loading && <div className="text-center p-8"><div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div><p className="mt-2">Analyzing market trends...</p></div>}
            {error && <p className="text-red-500 text-center">{error}</p>}
            
            {advice && (
                <div className="space-y-4 fade-in">
                    <div className="bg-white p-4 rounded-lg shadow-md border border-gray-100">
                         <h3 className="text-lg font-bold text-gray-700 mb-2">Africa Market Overview</h3>
                         <LanguageToggle selectedLang={lang} onSelectLang={setLang} />
                         <p className="text-gray-600 text-sm mt-2">{advice.multilingual?.market_summary?.[lang]}</p>
                    </div>

                    <div className="bg-white p-4 rounded-lg shadow-md border border-gray-100">
                        <h3 className="text-xl font-bold text-gray-800 mb-2">Your Recommendation</h3>
                        <div className="flex items-center gap-4 mt-2">
                             {renderRecommendationIcon()}
                            <div>
                               <p className="text-lg font-semibold text-gray-800">{advice.multilingual?.recommendation?.[lang]}</p>
                               <p className="text-gray-600">{advice.multilingual?.explanation?.[lang]}</p>
                            </div>
                        </div>
                    </div>

                    {advice.collective_opportunity && (
                        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg shadow-md">
                            <div className="flex">
                                <div className="flex-shrink-0">
                                    <UsersIcon className="h-6 w-6 text-yellow-500" />
                                </div>
                                <div className="ml-3">
                                    <p className="text-sm font-bold text-yellow-800">Collective Selling Opportunity!</p>
                                    <p className="mt-1 text-sm text-yellow-700">{advice.collective_opportunity?.[lang]}</p>
                                </div>
                            </div>
                        </div>
                    )}


                     <div className="bg-white p-4 rounded-lg shadow-md border border-gray-100">
                        <h3 className="text-lg font-bold text-gray-700 mb-2">Price Trend (14 Days)</h3>
                        <ResponsiveContainer width="100%" height={200}>
                            <LineChart data={formattedPriceHistory}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" fontSize={12}/>
                                <YAxis width={40} fontSize={12} />
                                <Tooltip />
                                <Legend />
                                <Line type="monotone" dataKey="price" stroke="#16a34a" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 8 }} name="Price (KSh)"/>
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MarketTab;