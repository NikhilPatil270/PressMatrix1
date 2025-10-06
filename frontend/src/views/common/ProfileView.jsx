// src/views/common/ProfileView.js
import React, { useState, useEffect, useContext } from 'react';
import { User } from 'lucide-react';
// NOTE: Must import AuthContext, fetchAPI, UI components, and utility from their new locations
import AuthContext from '../../context/AuthContext';
import { fetchAPI } from '../../api/fetchAPI';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import AlertMessage from '../../components/ui/AlertMessage';
import Button from '../../components/ui/Button';
import SectionTitle from '../../components/ui/SectionTitle';
import { formatDate, getRoleDisplayName } from '../../utils/formatters';

const ProfileView = () => {
    const { token } = useContext(AuthContext); // user is implicitly available via profile fetch
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchProfile = async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await fetchAPI('/users/profile', 'GET', null, token);
            setProfile(result);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchProfile();
        }
    }, [token]);

    if (loading) return <LoadingSpinner />;
    if (error) return <AlertMessage message={error} type="error" />;
    if (!profile) return <AlertMessage message="Profile data not found." type="error" />;

    return (
        <div className="bg-white p-8 rounded-xl shadow-2xl max-w-4xl mx-auto space-y-6">
            <SectionTitle icon={User}>User Profile</SectionTitle>

            <div className="border-t border-gray-200 pt-4 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
                <div className="py-2">
                    <div className="text-sm font-medium text-gray-500">Name</div>
                    <div className="mt-1 text-lg font-semibold text-gray-900">{profile.name}</div>
                </div>
                <div className="py-2">
                    <div className="text-sm font-medium text-gray-500">Email</div>
                    <div className="mt-1 text-lg text-gray-900">{profile.email}</div>
                </div>
                <div className="py-2">
                    <div className="text-sm font-medium text-gray-500">Role</div>
                    <div className="mt-1 text-lg font-bold text-indigo-600">{getRoleDisplayName(profile.role)}</div>
                </div>
                <div className="py-2">
                    <div className="text-sm font-medium text-gray-500">Account Created</div>
                    <div className="mt-1 text-lg text-gray-900">{formatDate(profile.created_at)}</div>
                </div>
                {profile.upper_role_id && (
                    <div className="py-2 col-span-1 md:col-span-2">
                        <div className="text-sm font-medium text-gray-500">Superior</div>
                        <div className="mt-1 text-lg text-gray-900 font-medium">
                            {profile.upper_role_id.name} 
                            <span className="text-sm ml-2 text-gray-500">({getRoleDisplayName(profile.upper_role_id.role)})</span>
                        </div>
                    </div>
                )}
            </div>

            <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end">
                <Button variant="secondary" onClick={() => console.log('Edit profile coming soon!')}>Edit Profile (Coming Soon)</Button>
            </div>
        </div>
    );
};

export default ProfileView;