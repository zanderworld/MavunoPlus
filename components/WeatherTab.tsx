import React, { useState, useEffect, useCallback } from 'react';
import { getWeatherAdvice, getPestPrediction, getPlantingAdvice } from '../services/geminiService';
import { WeatherForecast, PestPrediction, PlantingAdvice } from '../types';
import { SunIcon } from './icons/SunIcon';
import { CloudRainIcon } from './icons/CloudRainIcon';
import { BugIcon } from './icons/BugIcon';
import LanguageToggle from './LanguageToggle';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';


const WeatherTab: React.FC = () => {
    const [region, setRegion] = useState('Kisumu');
    const [plantingCrop, setPlantingCrop] = useState('Maize');
    
    const [forecast, setForecast] = useState<WeatherForecast | null>(null);
    const [pestPrediction, setPestPrediction] = useState<PestPrediction | null>(null);
    const [plantingAdvice, setPlantingAdvice] = useState<PlantingAdvice | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [lang, setLang] = useState<'en' | 'sw' | 'fr'>('en');

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const [advice, pest, planting] = await Promise.all([
                getWeatherAdvice(region),
                getPestPrediction(region),
                getPlantingAdvice(plantingCrop, region)
            ]);
            setForecast(advice);
            setPestPrediction(pest);
            setPlantingAdvice(planting);
        } catch (e) {
            setError('Failed to fetch dashboard data. Please check your connection.');
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, [region, plantingCrop]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const getRiskColor = (level: 'low' | 'medium' | 'high') => {
        if (level === 'high') return 'bg-red-100 text-red-800';
        if (level === 'medium') return 'bg-orange-100 text-orange-800';
        return 'bg-green-100 text-green-800';
    };

    const renderLoader = () => (
        <div className="flex flex-col items-center justify-center p-8 text-center text-gray-500">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
            <p className="mt-4">Loading Farmer Dashboard...</p>
        </div>
    );
    
    return (
        <div className="p-4 bg-sky-50 min-h-full">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Farmer Dashboard</h2>
            <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                    <label htmlFor="region" className="block text-sm font-medium text-gray-700 mb-1">Region:</label>
                    <select 
                        id="region" 
                        value={region} 
                        onChange={(e) => setRegion(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                    >
                        <option>Kisumu</option>
                        <option>Eldoret</option>
                        <option>Garissa</option>
                        <option>Nairobi</option>
                    </select>
                </div>
                 <div>
                    <label htmlFor="plantingCrop" className="block text-sm font-medium text-gray-700 mb-1">Crop for Planting Advice:</label>
                    <select 
                        id="plantingCrop" 
                        value={plantingCrop} 
                        onChange={(e) => setPlantingCrop(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                    >
                        <option>Maize</option>
                        <option>Beans</option>
                        <option>Potatoes</option>
                    </select>
                </div>
            </div>
            
            <LanguageToggle selectedLang={lang} onSelectLang={setLang} />

            {loading && renderLoader()}
            {error && <p className="text-red-500 text-center p-4">{error}</p>}

            {!loading && !error && (
                <div className="space-y-4 mt-4">
                    {/* Weather Forecast */}
                    {forecast && (
                        <div className="bg-white p-4 rounded-lg shadow-md border border-gray-100 fade-in">
                            <div className="flex justify-between items-start">
                                <h3 className="text-lg font-bold text-gray-800">Weather Forecast</h3>
                                {forecast.forecast?.en.toLowerCase().includes('rain') ? <CloudRainIcon className="w-10 h-10 text-blue-400" /> : <SunIcon className="w-10 h-10 text-yellow-400" />}
                            </div>
                             <p className="text-gray-600 my-2">{forecast.forecast?.[lang]}</p>
                             <p className="text-green-800 bg-green-50 p-2 rounded-md text-sm"><span className="font-semibold">Action:</span> {forecast.action?.[lang]}</p>
                        </div>
                    )}
                    {/* Pest & Disease Alert */}
                    {pestPrediction && (
                         <div className="bg-white p-4 rounded-lg shadow-md border border-gray-100 fade-in">
                            <div className="flex justify-between items-start">
                                <h3 className="text-lg font-bold text-gray-800">Pest & Disease Alert</h3>
                                <BugIcon className="w-10 h-10 text-red-500"/>
                            </div>
                            <div className="flex items-baseline gap-2 mt-2">
                                <span className={`px-3 py-1 text-sm font-bold rounded-full ${getRiskColor(pestPrediction.riskLevel)}`}>{pestPrediction.riskLevel.toUpperCase()}</span>
                                <p className="text-gray-700 font-semibold">{pestPrediction.pestName}</p>
                            </div>
                             <p className="text-orange-800 bg-orange-50 p-2 mt-2 rounded-md text-sm"><span className="font-semibold">Prevention:</span> {pestPrediction.preventionTip?.[lang]}</p>
                             <div className="mt-4">
                                <h4 className="text-sm font-semibold text-gray-600 mb-2">Pest Risk Trend (Last 4 Weeks)</h4>
                                <ResponsiveContainer width="100%" height={100}>
                                    <BarChart data={pestPrediction.history}>
                                        <XAxis dataKey="week" fontSize={10} tickLine={false} axisLine={false} />
                                        <YAxis domain={[0, 100]} hide />
                                        <Tooltip contentStyle={{ fontSize: '12px', padding: '2px 8px' }} />
                                        <Bar dataKey="risk" fill="#ef4444" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                             </div>
                        </div>
                    )}
                    {/* Planting Advisor */}
                    {plantingAdvice && (
                         <div className="bg-white p-4 rounded-lg shadow-md border border-gray-100 fade-in">
                            <h3 className="text-lg font-bold text-gray-800">Planting Advisor for {plantingCrop}</h3>
                             <p className="text-blue-800 font-semibold my-2">{plantingAdvice.recommendation?.[lang]}</p>
                             <p className="text-gray-600 bg-gray-50 p-2 rounded-md text-sm"><span className="font-semibold">Reason:</span> {plantingAdvice.reason?.[lang]}</p>
                        </div>
                    )}

                </div>
            )}
        </div>
    );
};

export default WeatherTab;