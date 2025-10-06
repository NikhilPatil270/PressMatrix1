// src/views/AdminView.js
import React, { useContext } from 'react';
import { Users } from 'lucide-react';
// NOTE: Must import AuthContext, hooks, UI components, and utility from their new locations
import AuthContext from '../context/AuthContext';
import { useUserLists } from '../hooks/useUserLists';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import AlertMessage from '../components/ui/AlertMessage';
import Button from '../components/ui/Button';
import SectionTitle from '../components/ui/SectionTitle';
import { getRoleDisplayName } from '../utils/formatters';

const AdminView = () => {
    const { token } = useContext(AuthContext);
    // Admin fetches all users
    const { users, loading, error } = useUserLists(token, 'admin'); 

    return (
        <div className="space-y-8">
            <SectionTitle icon={Users}>All Users Management</SectionTitle>
            {loading && <LoadingSpinner />}
            {error && <AlertMessage message={error} type="error" />}

            <div className="overflow-x-auto bg-white rounded-xl shadow-lg">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Superior ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {users.map(user => (
                            <tr key={user._id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.email}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-indigo-600 font-semibold">{getRoleDisplayName(user.role)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-400">{user.upper_role_id || 'N/A'}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <Button variant="danger" className="py-1 px-2 text-xs" onClick={() => {
                                        // TODO: Implement actual delete logic (DELETE /api/users/:id)
                                        console.log('Delete user:', user._id);
                                    }}>Delete</Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminView;