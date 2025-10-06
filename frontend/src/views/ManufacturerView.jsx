// src/views/ManufacturerView.js
import React, { useContext } from 'react';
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
import AnalyticsChart from './common/AnalyticsChart';

const ManufacturerView = () => {
    const { token, user } = useContext(AuthContext);
    const { users, loading: loadingUsers, refetch: refetchUsers } = useUserLists(token, user.role);
    const { data: stats, loading: loadingStats, error: errorStats, refetch: refetchStats } = useDashboardData(user.role, '/newspapers/manufacturer-stats');
    
    const handleDistribution = async (data) => {
        try {
            await fetchAPI('/newspapers/distribution', 'POST', data, token);
            refetchStats();
        } catch (error) {
            throw error;
        }
    };

    return (
        <div className="space-y-12">
            <SectionTitle icon={TrendingUp}>Manufacturer Dashboard: Overview</SectionTitle>
            
            {loadingStats && <LoadingSpinner />}
            {errorStats && <AlertMessage message={errorStats} type="error" />}

            {stats && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatsCard title="Produced Today" value={stats.newspapersProduced.toLocaleString()} icon={Package} colorClass="bg-indigo-600" />
                    <StatsCard title="Total Production" value={stats.totalNewspapers.toLocaleString()} icon={Layers} colorClass="bg-blue-600" />
                    <StatsCard title="Total Sold (Estimate)" value={stats.totalSold.toLocaleString()} icon={DollarSign} colorClass="bg-green-600" />
                    <StatsCard title="Distribution Rate" value={`${stats.distributionRate.toFixed(1)}%`} icon={TrendingUp} colorClass="bg-pink-600" />
                </div>
            )}
            
            <DistributionForm senderRole={user.role} onSubmit={handleDistribution} users={users} loadingUsers={loadingUsers} />
            <AnalyticsChart role={user.role} token={token} />
        </div>
    );
};

export default ManufacturerView;