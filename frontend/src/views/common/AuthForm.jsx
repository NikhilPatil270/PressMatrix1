// src/views/common/AuthForm.js
import React, { useState, useEffect, useMemo } from 'react';
// NOTE: Must import fetchAPI, UI components, and utility from their new locations
import { fetchAPI } from '../../api/fetchAPI';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import AlertMessage from '../../components/ui/AlertMessage';
import Button from '../../components/ui/Button';
import { getRoleDisplayName } from '../../utils/formatters';

const AuthForm = ({ onLoginSuccess }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('');
    const [upperRoleId, setUpperRoleId] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [superiorUsers, setSuperiorUsers] = useState([]);
    const [loadingSuperiors, setLoadingSuperiors] = useState(false);

    const roles = ['admin', 'manufacturer', 'district_distributor', 'area_distributor', 'vendor'];

    // Determine the required superior role for signup
    const requiredSuperiorRole = useMemo(() => {
        if (!role || ['admin', 'manufacturer'].includes(role)) return null;
        if (role === 'district_distributor') return 'manufacturer';
        if (role === 'area_distributor') return 'district_distributor';
        if (role === 'vendor') return 'area_distributor';
        return null;
    }, [role]);

    // Fetch superior users list for signup
    useEffect(() => {
        const fetchSuperiors = async () => {
            if (requiredSuperiorRole) {
                setLoadingSuperiors(true);
                try {
                    // NOTE: fetchAPI used here without a token, assuming /users/role is public or used only for self-registration
                    const result = await fetchAPI(`/users/role/${requiredSuperiorRole}`);
                    setSuperiorUsers(result);
                } catch (err) {
                    setError(`Failed to load superiors: ${err.message}`);
                    setSuperiorUsers([]);
                } finally {
                    setLoadingSuperiors(false);
                }
            } else {
                setSuperiorUsers([]);
                setUpperRoleId('');
            }
        };
        fetchSuperiors();
    }, [requiredSuperiorRole]);


    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        const endpoint = isLogin ? '/auth/login' : '/auth/signup';
        const body = isLogin
            ? { email, password }
            : { name, email, password, role, ... (upperRoleId && { upper_role_id: upperRoleId }) };

        try {
            const result = await fetchAPI(endpoint, 'POST', body);
            onLoginSuccess(result);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
            <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-2xl space-y-6">
                <h1 className="text-3xl font-bold text-center text-indigo-700">
                    {isLogin ? 'Login' : 'Create Account'}
                </h1>
                <p className="text-center text-gray-500">Newspaper Distribution System</p>

                <AlertMessage message={error} type="error" />

                <form onSubmit={handleSubmit} className="space-y-4">
                    {!isLogin && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Full Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required={!isLogin}
                                className="mt-1 w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                            />
                        </div>
                    )}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Email Address</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="mt-1 w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="mt-1 w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>
                    {!isLogin && (
                        <>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Role</label>
                                <select
                                    value={role}
                                    onChange={(e) => setRole(e.target.value)}
                                    required
                                    className="mt-1 w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                                >
                                    <option value="">Select Role</option>
                                    {roles.map(r => (
                                        <option key={r} value={r}>{getRoleDisplayName(r)}</option>
                                    ))}
                                </select>
                            </div>
                            {requiredSuperiorRole && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">
                                        Superior ({getRoleDisplayName(requiredSuperiorRole)})
                                        {loadingSuperiors && <span className="ml-2 text-xs text-gray-500"> (Loading...)</span>}
                                    </label>
                                    <select
                                        value={upperRoleId}
                                        onChange={(e) => setUpperRoleId(e.target.value)}
                                        required={!loadingSuperiors}
                                        disabled={loadingSuperiors}
                                        className="mt-1 w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                                    >
                                        <option value="">Select Superior</option>
                                        {superiorUsers.map(user => (
                                            <option key={user._id} value={user._id}>{user.name} ({user.email})</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                        </>
                    )}

                    <Button type="submit" disabled={loading} className="w-full">
                        {loading ? <LoadingSpinner /> : (isLogin ? 'Login' : 'Sign Up')}
                    </Button>
                </form>

                <div className="text-center">
                    <button
                        onClick={() => setIsLogin(!isLogin)}
                        className="text-sm text-indigo-600 hover:text-indigo-800 transition duration-150 ease-in-out font-medium"
                    >
                        {isLogin
                            ? "Don't have an account? Sign up"
                            : "Already have an account? Log in"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AuthForm;