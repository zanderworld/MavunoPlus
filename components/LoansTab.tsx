import React, { useState } from 'react';
import { getLoanOffer } from '../services/geminiService';
import { LoanOffer } from '../types';
import { CoinIcon } from './icons/CoinIcon';
import LanguageToggle from './LanguageToggle';
import { UserIcon } from './icons/UserIcon';

const LoansTab: React.FC = () => {
    const [loanOffer, setLoanOffer] = useState<LoanOffer | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showOffer, setShowOffer] = useState(false);
    const [lang, setLang] = useState<'en' | 'sw' | 'fr'>('en');


    const handleCheckOffer = async () => {
        setLoading(true);
        setError(null);
        setShowOffer(false);
        try {
            const offer = await getLoanOffer('FARMER-001'); // Using a mock ID
            setLoanOffer(offer);
            // Add a small delay for animation effect
            setTimeout(() => {
                setShowOffer(true);
            }, 500);
        } catch (e) {
            setError('Failed to retrieve loan offer.');
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-4 bg-sky-50 min-h-full flex flex-col items-center justify-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">Financial Inclusion</h2>
            <p className="text-center text-gray-600 mb-6">Check if you qualify for a micro-loan to help you grow.</p>
            
            {!showOffer && (
                <button
                    onClick={handleCheckOffer}
                    disabled={loading}
                    className="flex items-center justify-center px-8 py-4 bg-green-600 text-white font-bold rounded-full hover:bg-green-700 disabled:bg-gray-400 transition-all duration-300 transform hover:scale-105 shadow-lg"
                >
                    {loading ? (
                        <>
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                            Checking...
                        </>
                    ) : 'Check My Loan Offer'}
                </button>
            )}

            {error && <p className="text-red-500 text-center mt-4">{error}</p>}

            {showOffer && loanOffer && (
                <div className="w-full max-w-sm bg-white p-6 rounded-2xl shadow-xl border border-gray-100 transition-all duration-500 transform scale-100 fade-in">
                    <div className="flex flex-col items-center text-center">
                        <div className={`transition-transform duration-700 ${loading ? 'animate-spin' : ''}`}>
                             <CoinIcon className="w-16 h-16 text-yellow-500" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-800 mt-4 mb-2">Loan Offer Status</h3>
                        
                        <LanguageToggle selectedLang={lang} onSelectLang={setLang} />
                        
                        {loanOffer.qualifies ? (
                            <div className="mt-4 text-left w-full">
                                <p className="p-3 bg-green-50 text-green-800 rounded-lg text-center font-semibold">{loanOffer.multilingual?.offer?.[lang]}</p>
                                <div className="mt-4 space-y-2">
                                    <p><span className="font-semibold">Amount:</span> KSh {loanOffer.amount_ksh.toLocaleString()}</p>
                                    <p><span className="font-semibold">Term:</span> {loanOffer.term_days} days</p>
                                    <p><span className="font-semibold">Repayment:</span> {loanOffer.multilingual?.repayment?.[lang]}</p>
                                </div>
                                
                                {/* Enhanced Financial Advisor Section */}
                                <div className="mt-4 pt-4 border-t border-gray-200">
                                    <div className="flex items-center gap-2 mb-2">
                                         <div className="flex-shrink-0 bg-green-200 text-green-700 rounded-full p-2"><UserIcon className="w-5 h-5" /></div>
                                         <h4 className="font-semibold text-green-700">Your Financial Advisor Says:</h4>
                                    </div>
                                    <p className="text-sm text-gray-700 bg-green-50 p-3 rounded-md">{loanOffer.multilingual?.advice?.[lang]}</p>
                                     <p className="text-xs text-gray-500 mt-2 text-center">
                                        Have more questions? Ask our AI Doctor!
                                    </p>
                                </div>
                            </div>
                        ) : (
                             <p className="p-3 bg-orange-100 text-orange-800 rounded-lg mt-4">{loanOffer.multilingual?.offer?.[lang]}</p>
                        )}

                        <button onClick={() => setShowOffer(false)} className="mt-6 text-sm text-gray-500 hover:underline">Check again</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LoansTab;