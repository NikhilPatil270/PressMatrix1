// src/views/DistributorView.js
import React, { useState, useContext, useMemo } from 'react';
import { Package, Layers, DollarSign, TrendingUp } from 'lucide-react';
// NOTE: Must import AuthContext, hooks, components, and utility from their new locations
import AuthContext from '../context/AuthContext';
import { fetchAPI } from '../api/fetchAPI';
import { useDashboardData } from '../hooks/useDashboardData';
import { useUserLists } from '../hooks/useUserLists';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import AlertMessage from '../components/ui/AlertMessage';
import StatsCard from '../components/ui/StatsCard';
import SectionTitle from '../components/ui/SectionTitle';
import DistributionForm from '../components/forms/DistributionForm';
import UpdateStatusModal from '../components/modals/UpdateStatusModal';
import AnalyticsChart from './common/AnalyticsChart';
import { getRoleDisplayName } from '../utils/formatters';

const DistributorView = () => {
    const { token, user } = useContext(AuthContext);
    const { users: subordinates, loading: loadingSubs } = useUserLists(token, user.role);
    
    const endpointMap = {
        district_distributor: '/newspapers/district-stats',
        area_distributor: '/newspapers/area-stats',
    };
    const statsEndpoint = endpointMap[user.role];
    
    // Fetch dashboard stats (e.g., total received, sold)
    const { data: stats, loading: loadingStats, error: errorStats, refetch: refetchStats } = useDashboardData(user.role, statsEndpoint);
    
    // Fetch all distributions (to filter for incoming status updates)
    const { data: distributions, loading: loadingDistributions, refetch: refetchDistributions } = useDashboardData(user.role, '/newspapers/distribution');

    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [selectedDistribution, setSelectedDistribution] = useState(null);

    // Handler for distributing downwards to subordinates
    const handleDistribution = async (data) => {
        try {
            await fetchAPI('/newspapers/distribution', 'POST', data, token);
            refetchStats();
            refetchDistributions();
        } catch (error) {
            throw error;
        }
    };

    // Prepare to open the modal for a specific distribution to update status
    const handleUpdateClick = (distribution) => {
        setSelectedDistribution(distribution);
        setIsUpdateModalOpen(true);
    };

    // Filter distributions that this user is the receiver of AND the status is not final/confirmed
    const pendingIncomingDistributions = useMemo(() => {
        if (!distributions || !user) return [];
        return distributions.filter(d => 
            d.receiver_id._id === user._id && 
            d.status !== 'delivered' && 
            d.status !== 'cancelled'
        ).sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    }, [distributions, user]);

    return (
        <div className="space-y-12">
            <SectionTitle icon={TrendingUp}>{getRoleDisplayName(user.role)} Dashboard: Overview</SectionTitle>
            
            {loadingStats && <LoadingSpinner />}
            {errorStats && <AlertMessage message={errorStats} type="error" />}

            {stats && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatsCard title="Received Today" value={stats.newspapersReceived.toLocaleString()} icon={Package} colorClass="bg-indigo-600" />
                    <StatsCard title="Total Distributed" value={stats.totalNewspapers.toLocaleString()} icon={Layers} colorClass="bg-blue-600" />
                    <StatsCard title="Total Sold (Estimate)" value={stats.totalSold.toLocaleString()} icon={DollarSign} colorClass="bg-green-600" />
                    <StatsCard title="Distribution Rate" value={`${stats.distributionRate.toFixed(1)}%`} icon={TrendingUp} colorClass="bg-pink-600" />
                </div>
            )}

            {/* Incoming Newspapers - For Status Update */}
            <div className="bg-white p-6 rounded-xl shadow-lg">
                <SectionTitle icon={Package}>Incoming Newspapers (Action Required)</SectionTitle>
                {loadingDistributions && <LoadingSpinner />}
                {pendingIncomingDistributions.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Newspaper</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Sender</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {pendingIncomingDistributions.map(d => (
                                    <tr key={d._id}>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{d.newspaper_name}</td>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{d.sender_id.name}</td>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{d.quantity}</td>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${d.status === 'distributed' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                                                {d.status.charAt(0).toUpperCase() + d.status.slice(1)}
                                            </span>
                                        </td>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm font-medium">
                                            <Button className="py-1 px-2 text-xs" onClick={() => handleUpdateClick(d)}>Update Status</Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <AlertMessage message="No pending incoming newspapers to update." type="info" />
                )}
            </div>
            
            <DistributionForm 
                senderRole={user.role} 
                onSubmit={handleDistribution} 
                users={subordinates} 
                loadingUsers={loadingSubs} 
            />

            <AnalyticsChart role={user.role} token={token} />

            {isUpdateModalOpen && selectedDistribution && (
                <UpdateStatusModal 
                    distribution={selectedDistribution} 
                    onClose={() => setIsUpdateModalOpen(false)}
                    onUpdate={refetchDistributions}
                    token={token}
                />
            )}
        </div>
    );
};

export default DistributorView;