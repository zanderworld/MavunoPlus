
import React from 'react';
import { BuildingIcon } from './icons/BuildingIcon';

interface Service {
    title: string;
    description: string;
    provider: string;
}

const governmentServices: Service[] = [
    {
        title: 'National Fertilizer Subsidy Program',
        description: 'Access subsidized fertilizer to reduce your input costs. Register at your nearest cooperative.',
        provider: 'Ministry of Agriculture',
    },
    {
        title: 'Free Soil Testing Initiative',
        description: 'Get your soil tested for free to understand its nutrient needs and improve your yields.',
        provider: 'County Government Extension Office',
    },
    {
        title: 'Youth in Agriculture Grant',
        description: 'Financial grants available for young farmers (18-35) starting or expanding their agribusiness.',
        provider: 'National Youth Fund',
    },
    {
        title: 'Water Harvesting & Irrigation Support',
        description: 'Support for constructing water pans and acquiring subsidized drip irrigation kits.',
        provider: 'Water Resources Authority',
    }
];

const ServicesTab: React.FC = () => {
    return (
        <div className="p-4 bg-sky-50 min-h-full">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Government & Partner Services</h2>
            <p className="text-gray-600 mb-6">
                Explore available programs and services to support your farming activities.
            </p>

            <div className="space-y-4">
                {governmentServices.map((service, index) => (
                    <div 
                        key={index} 
                        className="bg-white p-4 rounded-lg shadow-md border border-gray-100 fade-in"
                        style={{ animationDelay: `${index * 100}ms`}}
                    >
                        <div className="flex items-start">
                             <div className="flex-shrink-0 bg-gray-200 text-gray-600 rounded-full p-2 mr-4">
                                <BuildingIcon className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-800">{service.title}</h3>
                                <p className="text-sm font-semibold text-gray-500">{service.provider}</p>
                                <p className="text-gray-600 mt-2">{service.description}</p>
                                <button className="mt-3 text-sm font-semibold text-green-600 hover:text-green-800">
                                    Learn More &rarr;
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ServicesTab;
