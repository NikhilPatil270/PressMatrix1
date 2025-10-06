// src/views/VendorView.js
import React, { useState, useContext, useMemo } from 'react';
import { Package, Layers, DollarSign, TrendingUp, BarChart } from 'lucide-react';
// NOTE: Must import AuthContext, hooks, components, and utility from their new locations
import AuthContext from '../context/AuthContext';
import { useDashboardData } from '../hooks/useDashboardData';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import AlertMessage from '../components/ui/AlertMessage';
import StatsCard from '../components/ui/StatsCard';
import SectionTitle from '../components/ui/SectionTitle';
import ReportUnsoldModal from '../components/modals/ReportUnsoldModal';
import Button from '../components/ui/Button';
import { formatDate } from '../utils/formatters';

const VendorView = () => {
    const { token, user } = useContext(AuthContext);
    
    // Fetch stats (received, sold)
    const { data: stats, loading: loadingStats, error: errorStats, refetch: refetchStats } = useDashboardData(user.role, '/newspapers/vendor-stats');
    
    // Fetch full sales report (for the table)
    const { data: salesReport, loading: loadingSales, refetch: refetchSales } = useDashboardData(user.role, '/reports/sales');

    // Fetch distributions (to check for items that need unsold reports)
    const { data: distributions, loading: loadingDistributions, refetch: refetchDistributions } = useDashboardData(user.role, '/newspapers/distribution');

    const [isUnsoldModalOpen, setIsUnsoldModalOpen] = useState(false);
    const [selectedDistribution, setSelectedDistribution] = useState(null);

    const handleUpdateClick = (distribution) => {
        setSelectedDistribution(distribution);
        setIsUnsoldModalOpen(true);
    };

    // Filter distributions that need unsold quantity reported 
    const pendingUnsoldReports = useMemo(() => {
        if (!distributions || !user) return [];
        return distributions.filter(d => 
            d.receiver_id._id === user._id && 
            d.status === 'delivered' && // Must be received
            (d.total_unsold === 0 && d.quantity > 0) // And no unsold reported yet
        ).sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    }, [distributions, user]);


    return (
        <div className="space-y-12">
            <SectionTitle icon={TrendingUp}>Vendor Dashboard: Sales Overview</SectionTitle>

            {loadingStats && <LoadingSpinner />}
            {errorStats && <AlertMessage message={errorStats} type="error" />}

            {stats && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatsCard title="Received Today" value={stats.newspapersReceived.toLocaleString()} icon={Package} colorClass="bg-indigo-600" />
                    <StatsCard title="Total Received" value={stats.totalNewspapers.toLocaleString()} icon={Layers} colorClass="bg-blue-600" />
                    <StatsCard title="Total Sold" value={stats.totalSold.toLocaleString()} icon={DollarSign} colorClass="bg-green-600" />
                    <StatsCard title="Sales Rate" value={`${stats.distributionRate.toFixed(1)}%`} icon={TrendingUp} colorClass="bg-pink-600" />
                </div>
            )}
            
            {/* Unsold Reporting */}
            <div className="bg-white p-6 rounded-xl shadow-lg">
                <SectionTitle icon={BarChart}>Report Unsold Newspapers</SectionTitle>
                {loadingDistributions && <LoadingSpinner />}
                {pendingUnsoldReports.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Newspaper</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Sender</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date Received</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {pendingUnsoldReports.map(d => (
                                    <tr key={d._id}>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{d.newspaper_name}</td>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{d.sender_id.name}</td>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{d.quantity}</td>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{formatDate(d.created_at)}</td>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm font-medium">
                                            <Button className="py-1 px-2 text-xs bg-red-500 hover:bg-red-600" onClick={() => handleUpdateClick(d)}>Report Unsold</Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <AlertMessage message="All received newspapers have been processed." type="info" />
                )}
            </div>

            {/* Detailed Sales Report */}
            <div className="bg-white p-6 rounded-xl shadow-lg">
                <SectionTitle icon={DollarSign}>Detailed Sales Report</SectionTitle>
                {loadingSales && <LoadingSpinner />}
                {salesReport && salesReport.distributions.length > 0 ? (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
                            {/* Assuming salesReport.summary exists with these keys */}
                            <StatsCard title="Total Received" value={salesReport.summary.total_received} icon={Package} colorClass="bg-blue-500" />
                            <StatsCard title="Total Sold" value={salesReport.summary.total_sold} icon={DollarSign} colorClass="bg-green-500" />
                            <StatsCard title="Total Unsold" value={salesReport.summary.total_unsold} icon={Layers} colorClass="bg-red-500" />
                        </div>

                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Newspaper</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Unsold</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Sold</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {salesReport.distributions.map(d => (
                                        <tr key={d._id}>
                                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{d.newspaper_name}</td>
                                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{d.quantity}</td>
                                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{d.total_unsold || 0}</td>
                                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{d.quantity - (d.total_unsold || 0)}</td>
                                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{formatDate(d.created_at)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    <AlertMessage message="No sales data available." type="info" />
                )}
            </div>

            {isUnsoldModalOpen && selectedDistribution && (
                <ReportUnsoldModal 
                    distribution={selectedDistribution} 
                    onClose={() => setIsUnsoldModalOpen(false)}
                    onUpdate={() => { refetchDistributions(); refetchStats(); refetchSales(); }}
                    token={token}
                />
            )}
        </div>
    );
};

export default VendorView;