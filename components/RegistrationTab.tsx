import React, { useState } from 'react';
import { Farmer } from '../types';

const RegistrationTab: React.FC = () => {
    const [formData, setFormData] = useState<Farmer>({
        name: '',
        phone: '',
        region: 'Kisumu',
        crop: 'Maize',
        language: 'en'
    });
    const [registeredFarmers, setRegisteredFarmers] = useState<Farmer[]>([]);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value as any }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // In a real app, this would be sent to a backend.
        // Here, we'll just add it to a local list and show a message.
        const newFarmer = { ...formData };
        setRegisteredFarmers(prev => [...prev, newFarmer]);
        setSuccessMessage(`Successfully registered ${newFarmer.name}! They will now receive alerts.`);
        setFormData({
            name: '',
            phone: '',
            region: 'Kisumu',
            crop: 'Maize',
            language: 'en'
        });

        setTimeout(() => setSuccessMessage(null), 5000); // Hide message after 5 seconds
    };

    return (
        <div className="p-4 bg-sky-50 min-h-full">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Register Farmer</h2>
            <p className="text-gray-600 mb-4">
                Use this form to register a new farmer or a group of farmers. They will receive important alerts via SMS.
            </p>

            {successMessage && (
                <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-4 fade-in" role="alert">
                    <p className="font-bold">Success</p>
                    <p>{successMessage}</p>
                </div>
            )}

            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md border border-gray-100 space-y-4">
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">Farmer's Full Name</label>
                    <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" />
                </div>
                <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700">Phone Number (for SMS)</label>
                    <input type="tel" name="phone" id="phone" value={formData.phone} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" placeholder="e.g., 0712345678" />
                </div>
                <div>
                    <label htmlFor="region" className="block text-sm font-medium text-gray-700">Region</label>
                    <select name="region" id="region" value={formData.region} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500">
                        <option>Kisumu</option>
                        <option>Eldoret</option>
                        <option>Garissa</option>
                        <option>Nairobi</option>
                        <option>Molo</option>
                    </select>
                </div>
                 <div>
                    <label htmlFor="crop" className="block text-sm font-medium text-gray-700">Primary Crop</label>
                    <select name="crop" id="crop" value={formData.crop} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500">
                        <option>Maize</option>
                        <option>Beans</option>
                        <option>Potatoes</option>
                        <option>Tomatoes</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="language" className="block text-sm font-medium text-gray-700">Preferred Language</label>
                    <select name="language" id="language" value={formData.language} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500">
                        <option value="en">English</option>
                        <option value="sw">Swahili</option>
                        <option value="fr">French</option>
                    </select>
                </div>

                <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
                    Register Farmer
                </button>
            </form>

            {registeredFarmers.length > 0 && (
                <div className="mt-6">
                    <h3 className="text-lg font-medium text-gray-900">Registered in this session:</h3>
                    <ul className="mt-2 list-disc list-inside text-gray-600">
                        {registeredFarmers.map((farmer, index) => (
                            <li key={index}>{farmer.name} ({farmer.phone})</li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default RegistrationTab;
