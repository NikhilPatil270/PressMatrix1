// src/components/ui/SectionTitle.js
import React from 'react';

// Assumes the calling component will pass the icon component (e.g., { icon: Package })

const SectionTitle = ({ children, icon: Icon }) => (
    <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center border-b pb-2">
        {Icon && <Icon className="w-6 h-6 mr-2 text-indigo-600" />}
        {children}
    </h2>
);

export default SectionTitle;