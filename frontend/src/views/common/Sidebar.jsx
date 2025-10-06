// src/views/common/Sidebar.js
import React, { useContext } from 'react';
import { LogOut, User, Home, Layers, Users } from 'lucide-react';
// NOTE: Must import AuthContext from its new location
import AuthContext from '../../context/AuthContext';
// NOTE: Must import utility from its new location
import { getRoleDisplayName } from '../../utils/formatters'; 

const Sidebar = ({ page, navigate, isSidebarOpen, setIsSidebarOpen }) => {
    const { user, logout } = useContext(AuthContext);
    
    // Safety check: Don't render if user is not available
    if (!user) return null;

    const navItems = [
        { id: 'dashboard', name: 'Dashboard', icon: Home, roles: ['admin', 'manufacturer', 'district_distributor', 'area_distributor', 'vendor'] },
        { id: 'distribution_history', name: 'History', icon: Layers, roles: ['manufacturer', 'district_distributor', 'area_distributor', 'vendor'] },
    ];

    return (
        <div className={`fixed inset-y-0 left-0 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 transition duration-200 ease-in-out flex flex-col w-64 bg-indigo-800 text-white z-30 shadow-2xl`}>
            {/* Close button for mobile (optional, but good practice) */}
            {isSidebarOpen && (
                 <button 
                    className="absolute top-2 right-2 p-1 md:hidden text-white hover:text-gray-200 z-40" 
                    onClick={() => setIsSidebarOpen(false)}
                 >
                    &times;
                 </button>
            )}

            <div className="flex items-center justify-center h-16 bg-indigo-900 shadow-md">
                <span className="text-xl font-extrabold tracking-widest uppercase">NDMS</span>
            </div>
            <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
                {navItems.filter(item => item.roles.includes(user.role)).map(item => (
                    <button
                        key={item.id}
                        onClick={() => navigate(item.id)}
                        className={`flex items-center w-full px-4 py-2 rounded-lg transition duration-150 ease-in-out ${page === item.id ? 'bg-indigo-700 font-bold shadow-inner' : 'hover:bg-indigo-700'}`}
                    >
                        <item.icon className="w-5 h-5 mr-3" />
                        {item.name}
                    </button>
                ))}
                
                {user.role === 'admin' && (
                     <button
                         onClick={() => navigate('dashboard')}
                         className={`flex items-center w-full px-4 py-2 rounded-lg transition duration-150 ease-in-out ${page === 'dashboard' ? 'bg-indigo-700 font-bold shadow-inner' : 'hover:bg-indigo-700'}`}
                     >
                         <Users className="w-5 h-5 mr-3" />
                         User Management
                     </button>
                )}
            </nav>
            <div className="p-4 border-t border-indigo-700">
                <button
                    onClick={() => navigate('profile')}
                    className={`flex items-center w-full px-4 py-2 rounded-lg transition duration-150 ease-in-out mb-2 ${page === 'profile' ? 'bg-indigo-700 font-bold shadow-inner' : 'hover:bg-indigo-700'}`}
                >
                    <User className="w-5 h-5 mr-3" />
                    Profile
                </button>
                <button
                    onClick={logout}
                    className="flex items-center w-full px-4 py-2 text-red-300 bg-red-800 rounded-lg hover:bg-red-700 transition duration-150 ease-in-out"
                >
                    <LogOut className="w-5 h-5 mr-3" />
                    Logout
                </button>
            </div>
        </div>
    );
};

export default Sidebar;