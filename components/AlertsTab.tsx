
import React, { useState } from 'react';

const AlertsTab: React.FC = () => {
    const [alertType, setAlertType] = useState('Weather');
    const [message, setMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    // This would be fetched from a backend in a real app
    const registeredFarmerCount = 157; 

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setSuccessMessage(null);

        // Simulate API call
        setTimeout(() => {
            setSuccessMessage(`Alert successfully broadcasted to ${registeredFarmerCount} farmers.`);
            setLoading(false);
            setMessage('');
        }, 1500);

        setTimeout(() => setSuccessMessage(null), 7000);
    };

    return (
        <div className="p-4 bg-sky-50 min-h-full">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Broadcast Alerts</h2>
            <p className="text-gray-600 mb-4">
                Send important SMS alerts to all registered farmers. The message should be concise and clear (under 160 characters).
            </p>

            {successMessage && (
                <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-4 fade-in" role="alert">
                    <p className="font-bold">Success</p>
                    <p>{successMessage}</p>
                </div>
            )}

            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md border border-gray-100 space-y-4">
                <div>
                    <label htmlFor="alertType" className="block text-sm font-medium text-gray-700">Alert Type</label>
                    <select
                        name="alertType"
                        id="alertType"
                        value={alertType}
                        onChange={(e) => setAlertType(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                    >
                        <option>Weather Warning</option>
                        <option>Government Fertilizers</option>
                        <option>Available Grants</option>
                        <option>Pest Outbreak</option>
                        <option>Community Meeting</option>
                    </select>
                </div>

                <div>
                    <label htmlFor="message" className="block text-sm font-medium text-gray-700">SMS Message</label>
                    <textarea
                        name="message"
                        id="message"
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        maxLength={160}
                        required
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                        placeholder="e.g., Heavy rain expected in Kisumu tomorrow. Secure your harvest."
                    />
                    <p className="text-right text-sm text-gray-500 mt-1">{message.length} / 160</p>
                </div>
                
                <p className="text-sm text-gray-600">
                    This message will be sent to <span className="font-bold">{registeredFarmerCount}</span> registered farmers.
                </p>

                <button
                    type="submit"
                    disabled={loading || !message}
                    className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:bg-gray-400"
                >
                    {loading ? (
                        <>
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                            Broadcasting...
                        </>
                    ) : 'Send Broadcast'}
                </button>
            </form>
        </div>
    );
};

export default AlertsTab;
