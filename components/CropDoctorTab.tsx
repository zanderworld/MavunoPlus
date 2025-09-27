import React, { useState, useEffect, useRef } from 'react';
import { diagnoseCrop, startFarmingChat } from '../services/geminiService';
import { CropDiagnosis, ChatMessage } from '../types';
import { UploadIcon } from './icons/UploadIcon';
import LanguageToggle from './LanguageToggle';
import { Chat } from '@google/genai';
import { SendIcon } from './icons/SendIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { UserIcon } from './icons/UserIcon';
import { PlantIcon } from './icons/PlantIcon';


const CropDoctorTab: React.FC = () => {
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [diagnosis, setDiagnosis] = useState<CropDiagnosis | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [file, setFile] = useState<File | null>(null);
    const [lang, setLang] = useState<'en' | 'sw' | 'fr'>('en');
    const [diagnosisMode, setDiagnosisMode] = useState<'image' | 'text'>('image');
    const [symptomText, setSymptomText] = useState('');

    // Chat state
    const [chatSession, setChatSession] = useState<Chat | null>(null);
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
    const [chatInput, setChatInput] = useState('');
    const [isChatLoading, setIsChatLoading] = useState(false);
    const chatContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Initialize the chat session when the component mounts
        setChatSession(startFarmingChat());
        setChatMessages([
            { role: 'model', text: 'Hello! I am MavunoPlus AI. Ask me anything about farming, from pest control to market prices.' }
        ]);
    }, []);

    useEffect(() => {
        // Scroll to the bottom of the chat when new messages are added
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [chatMessages]);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = event.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            setDiagnosis(null);
            setError(null);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(selectedFile);
        }
    };

    const handleDiagnose = async () => {
        setLoading(true);
        setError(null);
        setDiagnosis(null);

        try {
            if (diagnosisMode === 'image' && file && imagePreview) {
                const base64String = imagePreview.split(',')[1];
                const result = await diagnoseCrop(base64String, file.type, null);
                setDiagnosis(result);
            } else if (diagnosisMode === 'text' && symptomText.trim()) {
                const result = await diagnoseCrop(null, null, symptomText.trim());
                setDiagnosis(result);
            } else {
                setError("Please upload an image or describe the symptoms.");
                setLoading(false);
                return;
            }
        } catch (e) {
            setError('Failed to diagnose crop. Please try again.');
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleSendChatMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!chatInput.trim() || !chatSession || isChatLoading) return;

        const userMessage: ChatMessage = { role: 'user', text: chatInput };
        setChatMessages(prev => [...prev, userMessage]);
        setChatInput('');
        setIsChatLoading(true);

        try {
            const stream = await chatSession.sendMessageStream({ message: userMessage.text });
            let modelResponse = '';
            setChatMessages(prev => [...prev, { role: 'model', text: '' }]);

            for await (const chunk of stream) {
                modelResponse += chunk.text;
                setChatMessages(prev => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1].text = modelResponse;
                    return newMessages;
                });
            }
        } catch (err) {
            console.error("Chat error:", err);
            setChatMessages(prev => [...prev, { role: 'model', text: 'Sorry, I encountered an error. Please try again.' }]);
        } finally {
            setIsChatLoading(false);
        }
    };


    const confidenceColor = diagnosis && diagnosis.confidence < 0.6 ? 'text-orange-500' : 'text-green-500';

    return (
        <div className="p-4 bg-sky-50 min-h-full">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">AI Doctor</h2>
            
            <div className="bg-white p-4 rounded-lg shadow-md border border-gray-100">
                 <h3 className="text-lg font-semibold text-gray-700 mb-2">Crop Diagnosis Tool</h3>
                <div className="flex border-b mb-4">
                    <button onClick={() => setDiagnosisMode('image')} className={`flex-1 p-2 text-center font-semibold transition-colors duration-200 ${diagnosisMode === 'image' ? 'border-b-2 border-green-600 text-green-600' : 'text-gray-500'}`}>Upload Image</button>
                    <button onClick={() => setDiagnosisMode('text')} className={`flex-1 p-2 text-center font-semibold transition-colors duration-200 ${diagnosisMode === 'text' ? 'border-b-2 border-green-600 text-green-600' : 'text-gray-500'}`}>Describe Symptoms</button>
                </div>

                {diagnosisMode === 'image' && (
                    <>
                        <input
                            type="file"
                            id="file-upload"
                            className="hidden"
                            accept="image/*"
                            onChange={handleFileChange}
                        />
                        <label htmlFor="file-upload" className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                            {imagePreview ? (
                                <img src={imagePreview} alt="Crop preview" className="max-h-48 w-auto rounded-lg" />
                            ) : (
                                <>
                                <UploadIcon className="w-12 h-12 text-gray-400" />
                                <p className="mt-2 text-sm text-gray-500">Click to upload an image</p>
                                </>
                            )}
                        </label>
                    </>
                )}

                {diagnosisMode === 'text' && (
                     <div>
                        <textarea
                            rows={4}
                            value={symptomText}
                            onChange={(e) => setSymptomText(e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                            placeholder="e.g., The leaves on my maize are turning yellow with brown spots..."
                        />
                    </div>
                )}
               
                 <button
                    onClick={handleDiagnose}
                    disabled={loading || (diagnosisMode === 'image' && !imagePreview) || (diagnosisMode === 'text' && !symptomText.trim())}
                    className="w-full mt-4 p-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition-colors duration-300"
                >
                    {loading ? 'Diagnosing...' : 'Get Diagnosis'}
                </button>
            </div>

            {loading && (
                <div className="text-center mt-4">
                     <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
                     <p className="text-gray-600">Analyzing...</p>
                </div>
            )}

            {error && <p className="text-red-500 text-center mt-4">{error}</p>}

            {diagnosis && (
                <div className="mt-4 bg-white p-4 rounded-lg shadow-md border border-gray-100 fade-in">
                    <h3 className="text-xl font-bold text-gray-800 mb-2">Diagnosis Result</h3>
                    <LanguageToggle selectedLang={lang} onSelectLang={setLang} />
                    
                    <div className="mt-2 space-y-3">
                        <p><span className="font-semibold">Disease:</span> {diagnosis.multilingual?.disease?.[lang]}</p>
                        <p><span className="font-semibold">Confidence:</span> <span className={confidenceColor}>{(diagnosis.confidence * 100).toFixed(0)}%</span></p>
                        
                        {diagnosis.confidence < 0.6 ? (
                            <p className="p-2 bg-orange-100 text-orange-800 rounded-md mt-2">Confidence is low. Please consult a local cooperative agent for confirmation.</p>
                        ) : (
                           <>
                            <p><span className="font-semibold">Description:</span> {diagnosis.multilingual?.description?.[lang]}</p>
                            <p><span className="font-semibold">Cause:</span> {diagnosis.multilingual?.cause?.[lang]}</p>
                             <p><span className="font-semibold">Prevention:</span> {diagnosis.multilingual?.prevention?.[lang]}</p>
                            <div className="mt-4 pt-4 border-t">
                                <h4 className="font-semibold text-green-700 mb-2">Recommended Actions:</h4>
                                <ul className="list-disc list-inside space-y-2 text-green-800">
                                   {diagnosis.multilingual?.actions?.map((action, index) => (
                                       <li key={index} className="bg-green-50 p-2 rounded-md">{action?.[lang]}</li>
                                   ))}
                                </ul>
                            </div>
                           </>
                        )}
                    </div>
                </div>
            )}

            {/* AI Chat Section */}
            <div className="mt-6 bg-white p-4 rounded-lg shadow-md border border-gray-100">
                 <div className="flex items-center gap-2 mb-4">
                    <SparklesIcon className="w-6 h-6 text-green-600" />
                    <h3 className="text-lg font-semibold text-gray-700">Chat with MavunoPlus AI</h3>
                </div>
                <div ref={chatContainerRef} className="h-64 overflow-y-auto p-2 border rounded-md bg-gray-50 flex flex-col space-y-3">
                    {chatMessages.map((msg, index) => (
                        <div key={index} className={`flex items-start gap-2.5 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                            {msg.role === 'model' && <div className="flex-shrink-0 bg-green-200 text-green-700 rounded-full p-2"><PlantIcon className="w-5 h-5" /></div>}
                            <div className={`max-w-xs p-3 rounded-xl ${msg.role === 'user' ? 'bg-green-600 text-white rounded-br-none' : 'bg-gray-200 text-gray-800 rounded-bl-none'}`}>
                                <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                            </div>
                             {msg.role === 'user' && <div className="flex-shrink-0 bg-gray-300 text-gray-700 rounded-full p-2"><UserIcon className="w-5 h-5" /></div>}
                        </div>
                    ))}
                    {isChatLoading && chatMessages[chatMessages.length - 1].role === 'user' && (
                         <div className="flex items-start gap-2.5">
                            <div className="flex-shrink-0 bg-green-200 text-green-700 rounded-full p-2"><PlantIcon className="w-5 h-5" /></div>
                            <div className="max-w-xs p-3 rounded-xl bg-gray-200 text-gray-800 rounded-bl-none">
                                <div className="flex items-center space-x-1">
                                    <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                    <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                    <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce"></span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                <form onSubmit={handleSendChatMessage} className="mt-4 flex items-center gap-2">
                    <input 
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder="Ask about your loan, crops, etc..."
                        className="flex-grow p-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                        disabled={isChatLoading}
                    />
                    <button type="submit" disabled={isChatLoading || !chatInput.trim()} className="p-3 bg-green-600 text-white rounded-lg disabled:bg-gray-400 hover:bg-green-700">
                        <SendIcon className="w-5 h-5" />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CropDoctorTab;