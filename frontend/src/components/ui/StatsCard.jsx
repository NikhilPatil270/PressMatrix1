// src/components/ui/StatsCard.js
import React from 'react';

// Assumes the calling component will pass the icon component (e.g., { icon: Package })

const StatsCard = ({ title, value, icon: Icon, colorClass = 'bg-indigo-500' }) => (
    <div className="flex items-center p-4 bg-white rounded-xl shadow-lg transition duration-300 hover:shadow-xl">
        <div className={`p-3 rounded-full ${colorClass} bg-opacity-10 mr-4`}>
            {Icon && <Icon className={`h-6 w-6 ${colorClass.replace('bg-', 'text-')}`} />}
        </div>
        <div>
            <p className="text-sm font-medium text-gray-500">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
    </div>
);

export default StatsCard;