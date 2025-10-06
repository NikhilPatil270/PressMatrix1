// src/views/common/AnalyticsChart.js
import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { BarChart } from 'lucide-react';
// NOTE: Must import fetchAPI, UI components, and utility from their new locations
import { fetchAPI } from '../../api/fetchAPI';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import AlertMessage from '../../components/ui/AlertMessage';
import SectionTitle from '../../components/ui/SectionTitle';
import { formatDate } from '../../utils/formatters';

const AnalyticsChart = ({ role, token }) => {
    const [analyticsData, setAnalyticsData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchData = async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await fetchAPI('/newspapers/analytics', 'GET', null, token);
            setAnalyticsData(result);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchData();
        }
    }, [token]);

    if (loading) return <LoadingSpinner />;
    if (error) return <AlertMessage message={`Analytics Error: ${error}`} type="error" />;
    if (!analyticsData || analyticsData.dailyData.length === 0) return <AlertMessage message="No analytics data available for plotting." type="info" />;

    const { dailyData } = analyticsData;

    // Data for Pie Chart
    const totalSold = dailyData.reduce((sum, item) => sum + item.sold, 0);
    const totalUnsold = dailyData.reduce((sum, item) => sum + item.unsold, 0);
    const pieData = [
        { name: 'Sold', value: totalSold, color: '#4c51bf' },
        { name: 'Unsold', value: totalUnsold, color: '#f56565' },
    ];
    const COLORS = pieData.map(d => d.color);

    return (
        <div className="space-y-8">
            <SectionTitle icon={BarChart}>Distribution & Sales Analytics</SectionTitle>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-lg">
                    <h3 className="text-lg font-semibold mb-4">Daily Distribution vs. Sold</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={dailyData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                            <XAxis dataKey="date" tickFormatter={formatDate} angle={-15} textAnchor="end" height={50} />
                            <YAxis />
                            <Tooltip formatter={(value) => value.toLocaleString()} />
                            <Legend />
                            <Line type="monotone" dataKey="received" stroke="#3b82f6" name="Newspapers Received/Distributed" strokeWidth={2} />
                            <Line type="monotone" dataKey="sold" stroke="#10b981" name="Newspapers Sold" strokeWidth={2} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
                
                <div className="bg-white p-6 rounded-xl shadow-lg">
                    <h3 className="text-lg font-semibold mb-4">Sold vs Unsold Ratio</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={pieData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                fill="#8884d8"
                                paddingAngle={5}
                                dataKey="value"
                                labelLine={false}
                                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            >
                                {pieData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip formatter={(value) => value.toLocaleString()} />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default AnalyticsChart;