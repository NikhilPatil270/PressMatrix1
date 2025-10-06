// src/views/common/DistributionHistoryView.js
import React from 'react';
import { Layers } from 'lucide-react';
// NOTE: Must import hooks, UI components, and utility from their new locations
import { useDashboardData } from '../../hooks/useDashboardData';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import AlertMessage from '../../components/ui/AlertMessage';
import SectionTitle from '../../components/ui/SectionTitle';
import { formatDate } from '../../utils/formatters';

const DistributionHistoryView = ({ token, user }) => {
    // Reusing the hook to fetch all distribution records for the current user (sender or receiver)
    const { data: distributions, loading, error } = useDashboardData(user.role, '/newspapers/distribution');
    
    if (loading) return <LoadingSpinner />;
    if (error) return <AlertMessage message={error} type="error" />;
    if (!distributions || distributions.length === 0) return <AlertMessage message="No distribution history found." type="info" />;
    
    return (
        <div className="space-y-8">
            <SectionTitle icon={Layers}>Distribution History</SectionTitle>
            <div className="overflow-x-auto bg-white rounded-xl shadow-lg">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Newspaper</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sender</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Receiver</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity Sent</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Received Qty</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unsold Qty</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {distributions.map(d => (
                            <tr key={d._id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{d.newspaper_name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{d.sender_id?.name || 'N/A'}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{d.receiver_id?.name || 'N/A'}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{d.quantity}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{d.received_quantity || 'N/A'}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{d.total_unsold || 0}</td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                        d.status === 'delivered' ? 'bg-green-100 text-green-800' : 
                                        d.status === 'distributed' ? 'bg-yellow-100 text-yellow-800' : 
                                        'bg-gray-100 text-gray-800'
                                    }`}>
                                        {d.status.charAt(0).toUpperCase() + d.status.slice(1)}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(d.created_at)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default DistributionHistoryView;