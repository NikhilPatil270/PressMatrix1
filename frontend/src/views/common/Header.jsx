// src/views/common/Header.js
import React, { useContext } from 'react';
import { User, Menu } from 'lucide-react';
// NOTE: Must import AuthContext and utility from their new locations
import AuthContext from '../../context/AuthContext';
import { getRoleDisplayName } from '../../utils/formatters';

const Header = ({ page, navigate, setIsSidebarOpen }) => {
    const { user } = useContext(AuthContext);

    // Safety check
    if (!user) return null;

    const pageTitle = page.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

    return (
        <header className="flex items-center justify-between h-16 bg-white shadow-md px-4 md:px-6 z-20">
            <button className="md:hidden p-2 text-gray-600" onClick={() => setIsSidebarOpen(true)}>
                <Menu className="w-6 h-6" />
            </button>
            <div className="flex-1 flex justify-center md:justify-start">
                <h1 className="text-xl font-bold text-gray-800 hidden md:block">{pageTitle}</h1>
                <h1 className="text-xl font-bold text-gray-800 md:hidden">NDMS</h1>
            </div>
            <div className="flex items-center space-x-3">
                <span className="text-sm font-medium text-gray-600 hidden sm:inline">{user.name}</span>
                <span className="px-3 py-1 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-800">{getRoleDisplayName(user.role)}</span>
                <button onClick={() => navigate('profile')} className="p-2 rounded-full text-gray-600 hover:bg-gray-100 transition">
                    <User className="w-5 h-5" />
                </button>
            </div>
        </header>
    );
};

export default Header;