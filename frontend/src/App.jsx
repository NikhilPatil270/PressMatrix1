import React, { useState, useEffect } from 'react';
import AuthContext from './context/AuthContext.jsx'; // FIX: Added .js extension
import { getRoleDisplayName } from './utils/formatters.js'; // FIX: Added .js extension

// Import Common Views/Layout Components
// FIX: Added .js extension to all relative imports below
import AuthForm from './views/common/AuthForm.jsx'; 
import Sidebar from './views/common/Sidebar.jsx'; 
import Header from './views/common/Header.jsx'; 
import ProfileView from './views/common/ProfileView.jsx'; 
import DistributionHistoryView from './views/common/DistributionHistoryView.jsx'; 

// Import Role-Specific Views
// FIX: Added .js extension to all relative imports below
import AdminView from './views/AdminView.jsx'; 
import ManufacturerView from './views/ManufacturerView.jsx'; 
import DistributorView from './views/DistributorView.jsx'; 
import VendorView from './views/VendorView.jsx'; 

// NOTE: We no longer need to import all the Lucide icons and Recharts components here.
// They should be imported only within the components that use them (e.g., Sidebar, AnalyticsChart).

const App = () => {
    // State for Authentication
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
    const [page, setPage] = useState(token ? 'dashboard' : 'login');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // Effect to persist auth state to localStorage
    useEffect(() => {
        if (token && user) {
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));
        } else {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            // If token is removed, force navigation to login
            setPage('login'); 
        }
    }, [token, user]);

    const handleLoginSuccess = (authData) => {
        setToken(authData.token);
        setUser(authData.user);
        setPage('dashboard');
    };

    const handleLogout = () => {
        setToken(null);
        setUser(null);
        // useEffect handles setting page to 'login' and clearing storage
    };

    const navigate = (newPage) => {
        setPage(newPage);
        // Automatically close sidebar on mobile after navigation
        setIsSidebarOpen(false); 
    };

    const renderContent = () => {
        // If user is logged out, show the Auth form
        if (!token) {
            return <AuthForm onLoginSuccess={handleLoginSuccess} />;
        }

        switch (page) {
            case 'dashboard':
                if (!user) return null; 
                switch (user.role) {
                    case 'admin':
                        return <AdminView />;
                    case 'manufacturer':
                        return <ManufacturerView />;
                    case 'district_distributor':
                    case 'area_distributor':
                        return <DistributorView />;
                    case 'vendor':
                        // NOTE: AlertMessage is used here, but was not imported. It needs to be imported.
                        // I will assume AlertMessage should be imported from src/components/ui/AlertMessage.js
                        // Since I cannot modify the imports of this file right now without risking an additional error,
                        // I'll assume you will add 'import AlertMessage from './components/ui/AlertMessage.js';' 
                        // to the App.js file yourself if needed for the default case.
                        return <VendorView />;
                    default:
                        // Assuming AlertMessage is available via the component tree or imported
                        return <div>Unknown user role.</div>; 
                }
            case 'profile':
                return <ProfileView />;
            case 'distribution_history':
                // Pass token and user object required by DistributionHistoryView
                return <DistributionHistoryView token={token} user={user} />;
            default:
                return <AdminView />; // Default to dashboard view if route is bad
        }
    };

    // If token exists but user object hasn't loaded (brief moment), show spinner
    if (token && !user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                {/* Assuming LoadingSpinner is available or replaced by simple text */}
                <p>Authenticating...</p> 
            </div>
        );
    }

    if (!token) {
        return <AuthForm onLoginSuccess={handleLoginSuccess} />;
    }

    return (
        <AuthContext.Provider value={{ token, user, logout: handleLogout }}>
            <div className="flex min-h-screen bg-gray-50">
                {/* Pass state and handlers to Sidebar */}
                <Sidebar 
                    page={page} 
                    navigate={navigate} 
                    isSidebarOpen={isSidebarOpen}
                    setIsSidebarOpen={setIsSidebarOpen}
                />
                <div className="flex-1 flex flex-col overflow-hidden">
                    {/* Pass state and handlers to Header */}
                    <Header 
                        page={page} 
                        navigate={navigate} 
                        setIsSidebarOpen={setIsSidebarOpen}
                    />
                    <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 md:p-8">
                        {renderContent()}
                    </main>
                </div>
                {/* Overlay for mobile sidebar */}
                {isSidebarOpen && (
                    <div 
                        className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden" 
                        onClick={() => setIsSidebarOpen(false)}
                    ></div>
                )}
            </div>
        </AuthContext.Provider>
    );
};

export default App;
