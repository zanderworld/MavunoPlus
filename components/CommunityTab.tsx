
import React, { useState, useMemo } from 'react';
import { CommunityTip, LearningGuide, FarmEvaluationRequest } from '../types';
import { UserIcon } from './icons/UserIcon';
import { PlusIcon } from './icons/PlusIcon';
import { getLearningGuide } from '../services/geminiService';
import LanguageToggle from './LanguageToggle';

const initialTips: CommunityTip[] = [
    { 
        id: 1, 
        author: 'Asha Naburi', 
        region: 'Molo', 
        tip: 'Intercropping maize with beans has really helped improve my soil fertility and reduced pests!',
        badge: 'Top Contributor 🏆',
        comments: [
            { author: 'David Otieno', text: 'Great tip, Asha! Did you use a specific type of bean?' },
            { author: 'Asha Naburi', text: 'Yes, I used climbing beans. They work well with the maize stalks.' },
        ]
    },
    { id: 2, author: 'David Otieno', region: 'Kisumu', tip: 'Using shade nets for my tomato seedlings protected them from the harsh sun and improved their survival rate.', comments: [], badge: 'Rising Star ✨' },
    { id: 3, author: 'Fatima Ahmed', region: 'Garissa', tip: 'Drip irrigation saved me over 50% of water compared to furrow irrigation. A small investment that paid off.', comments: [{author: 'Asha Naburi', text: 'I agree! Drip irrigation is a game changer for arid areas.'}] },
];

const initialEvaluationRequests: FarmEvaluationRequest[] = [
    {
        id: 1,
        author: 'John Mwangi',
        region: 'Eldoret',
        title: 'Feedback on my new greenhouse setup for tomatoes?',
        description: 'I just set up this small greenhouse. I am worried about ventilation. Any advice from experienced tomato growers would be appreciated!',
        feedback: [
            { author: 'Asha Naburi', text: 'Looks good, John! Consider adding a side vent that you can roll up during the hottest part of the day.'}
        ]
    }
]

const LEARNING_TOPICS = ["Irrigation", "Fertilization", "Pest Control", "Soil Health", "Value Addition"];
const REGIONS = ['All', 'Kisumu', 'Eldoret', 'Garissa', 'Nairobi', 'Molo'];

const CommunityTab: React.FC = () => {
    const [tips, setTips] = useState<CommunityTip[]>(initialTips);
    const [evaluationRequests, setEvaluationRequests] = useState<FarmEvaluationRequest[]>(initialEvaluationRequests);
    const [newTip, setNewTip] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalContent, setModalContent] = useState<LearningGuide | null>(null);
    const [loadingGuide, setLoadingGuide] = useState(false);
    const [lang, setLang] = useState<'en' | 'sw' | 'fr'>('en');
    const [activeSection, setActiveSection] = useState<'tips' | 'evaluations'>('tips');
    const [regionFilter, setRegionFilter] = useState('All');

    const filteredTips = useMemo(() => {
        if (regionFilter === 'All') return tips;
        return tips.filter(tip => tip.region === regionFilter);
    }, [tips, regionFilter]);


    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newTip.trim()) {
            const newTipObject: CommunityTip = {
                id: tips.length + 1,
                author: 'You', 
                region: 'Your Region',
                tip: newTip.trim(),
                comments: [],
            };
            setTips([newTipObject, ...tips]);
            setNewTip('');
        }
    };

    const handleOpenGuide = async (topic: string) => {
        setIsModalOpen(true);
        setLoadingGuide(true);
        setModalContent(null);
        try {
            const guide = await getLearningGuide(topic);
            setModalContent(guide);
        } catch (error) {
            console.error("Failed to load learning guide", error);
            setModalContent({ topic, guide: [{en: 'Error loading content.', sw: 'Hitilafu ikipakia.', fr: 'Erreur de chargement.'}] });
        } finally {
            setLoadingGuide(false);
        }
    };

    const LearningLibraryModal = () => (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 relative">
                <button onClick={() => setIsModalOpen(false)} className="absolute top-2 right-2 text-gray-500 hover:text-gray-800 text-2xl">&times;</button>
                {loadingGuide && <p>Loading guide...</p>}
                {modalContent && (
                    <>
                        <h3 className="text-xl font-bold text-green-700 mb-2">{modalContent.topic} Guide</h3>
                        <LanguageToggle selectedLang={lang} onSelectLang={setLang} />
                        <ul className="mt-4 space-y-3 text-gray-700 list-disc list-inside">
                            {modalContent.guide?.map((item, index) => (
                               <li key={index} className="bg-gray-50 p-2 rounded">{item?.[lang]}</li>
                            ))}
                        </ul>
                    </>
                )}
            </div>
        </div>
    );

    return (
        <div className="p-4 bg-sky-50 min-h-full">
            {isModalOpen && <LearningLibraryModal />}
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Community & Learning</h2>

            <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-700 mb-2">Learning Library</h3>
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                    {LEARNING_TOPICS.map(topic => (
                        <button key={topic} onClick={() => handleOpenGuide(topic)} className="p-3 bg-white rounded-lg shadow-md border border-gray-100 text-green-700 font-semibold text-center hover:bg-green-50 transition-colors">
                            {topic}
                        </button>
                    ))}
                </div>
            </div>
            
            <div className="flex border-b mb-4">
                <button onClick={() => setActiveSection('tips')} className={`flex-1 p-2 text-center font-semibold transition-colors duration-200 ${activeSection === 'tips' ? 'border-b-2 border-green-600 text-green-600' : 'text-gray-500'}`}>Community Tips</button>
                <button onClick={() => setActiveSection('evaluations')} className={`flex-1 p-2 text-center font-semibold transition-colors duration-200 ${activeSection === 'evaluations' ? 'border-b-2 border-green-600 text-green-600' : 'text-gray-500'}`}>Farm Evaluations</button>
            </div>

            {activeSection === 'tips' && (
                <>
                <div className="bg-white p-4 rounded-lg shadow-md border border-gray-100 mb-4">
                    <form onSubmit={handleSubmit}>
                        <label htmlFor="new-tip" className="block text-sm font-medium text-gray-700 mb-1">Share a tip with fellow farmers:</label>
                        <textarea
                            id="new-tip"
                            rows={3}
                            value={newTip}
                            onChange={(e) => setNewTip(e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                            placeholder="e.g., I use neem oil as a natural pesticide..."
                        />
                        <button type="submit" className="flex items-center justify-center w-full mt-2 p-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors duration-300">
                            <PlusIcon className="w-5 h-5 mr-2" /> Share Tip
                        </button>
                    </form>
                </div>
                <div>
                     <label htmlFor="region-filter" className="block text-sm font-medium text-gray-700 mb-1">Filter by Region:</label>
                    <select id="region-filter" value={regionFilter} onChange={(e) => setRegionFilter(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md shadow-sm mb-4">
                       {REGIONS.map(r => <option key={r}>{r}</option>)}
                    </select>
                </div>
                <div className="space-y-4">
                    {filteredTips.map((tip, index) => (
                        <div key={tip.id} className="bg-white p-4 rounded-lg shadow-md border border-gray-100 fade-in" style={{ animationDelay: `${index * 100}ms`}}>
                            <div className="flex items-start">
                                <div className="flex-shrink-0 bg-green-200 text-green-700 rounded-full p-2 mr-3"><UserIcon className="w-6 h-6" /></div>
                                <div>
                                    <p className="font-semibold text-gray-800">{tip.author} {tip.badge && <span className="text-xs font-medium text-yellow-600 bg-yellow-100 px-2 py-0.5 rounded-full ml-1">{tip.badge}</span>}</p>
                                    <p className="text-sm text-gray-500">{tip.region}</p>
                                    <p className="text-gray-600 mt-2">"{tip.tip}"</p>
                                </div>
                            </div>
                            <div className="mt-3 pt-3 border-t border-gray-100">
                                <h4 className="text-xs font-semibold text-gray-500 mb-2">DISCUSSION ({tip.comments?.length || 0})</h4>
                                {tip.comments && tip.comments.length > 0 && (
                                    <div className="space-y-2">
                                        {tip.comments.map((comment, i) => (
                                            <div key={i} className="flex items-start text-sm ml-4">
                                                <UserIcon className="w-4 h-4 mr-2 mt-1 flex-shrink-0 text-gray-400" />
                                                <div><span className="font-semibold text-gray-700">{comment.author}: </span><span className="text-gray-600">{comment.text}</span></div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                <button className="text-sm text-green-600 hover:underline mt-2 ml-4">Add a comment...</button>
                            </div>
                        </div>
                    ))}
                </div>
                </>
            )}

            {activeSection === 'evaluations' && (
                <div className="space-y-4">
                    <div className="bg-white p-4 rounded-lg shadow-md border border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-700 mb-2">Request Farm Evaluation</h3>
                        <p className="text-sm text-gray-600 mb-3">Get feedback from experienced farmers in your community.</p>
                        <button className="flex items-center justify-center w-full p-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors duration-300">
                            <PlusIcon className="w-5 h-5 mr-2" /> New Evaluation Request
                        </button>
                    </div>
                     {evaluationRequests.map((req, index) => (
                        <div key={req.id} className="bg-white p-4 rounded-lg shadow-md border border-gray-100 fade-in" style={{ animationDelay: `${index * 100}ms`}}>
                             <div className="flex items-start">
                                <div className="flex-shrink-0 bg-blue-200 text-blue-700 rounded-full p-2 mr-3"><UserIcon className="w-6 h-6" /></div>
                                <div>
                                    <p className="font-semibold text-gray-800">{req.author}</p>
                                    <p className="text-sm text-gray-500">{req.region}</p>
                                </div>
                            </div>
                            <div className="mt-2">
                                <h4 className="font-semibold text-gray-800">{req.title}</h4>
                                <p className="text-gray-600 mt-1">"{req.description}"</p>
                            </div>
                            <div className="mt-3 pt-3 border-t border-gray-100">
                                <h4 className="text-xs font-semibold text-gray-500 mb-2">FEEDBACK ({req.feedback.length || 0})</h4>
                                <div className="space-y-2">
                                    {req.feedback.map((comment, i) => (
                                        <div key={i} className="flex items-start text-sm ml-4">
                                            <UserIcon className="w-4 h-4 mr-2 mt-1 flex-shrink-0 text-gray-400" />
                                            <div><span className="font-semibold text-gray-700">{comment.author}: </span><span className="text-gray-600">{comment.text}</span></div>
                                        </div>
                                    ))}
                                </div>
                                <button className="text-sm text-blue-600 hover:underline mt-2 ml-4">Give Feedback...</button>
                            </div>
                        </div>
                     ))}
                </div>
            )}
        </div>
    );
};

export default CommunityTab;