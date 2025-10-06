// src/components/forms/DistributionForm.js
import React, { useState, useMemo } from 'react';
import { Package } from 'lucide-react';
import LoadingSpinner from '../ui/LoadingSpinner';
import AlertMessage from '../ui/AlertMessage';
import Button from '../ui/Button';
import SectionTitle from '../ui/SectionTitle';

// NOTE: Utility imports from new locations
import { getRoleDisplayName } from '../../utils/formatters';

const DistributionForm = ({ senderRole, onSubmit, users, loadingUsers }) => {
    const [newspaperName, setNewspaperName] = useState('');
    const [quantity, setQuantity] = useState('');
    const [receiverId, setReceiverId] = useState('');
    const [submitting, setSubmitting] = useState(false);
    // Use an object to track success/error state
    const [status, setStatus] = useState(null); 

    const receiverRoleMap = {
        manufacturer: 'district_distributor',
        district_distributor: 'area_distributor',
        area_distributor: 'vendor',
    };

    const targetRole = receiverRoleMap[senderRole];
    // Filter users to only include those that match the target role
    const receiverUsers = users.filter(u => u.role === targetRole);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus(null); // Clear previous status
        setSubmitting(true);

        const data = {
            newspaper_name: newspaperName,
            quantity: Number(quantity),
            receiver_id: receiverId,
        };

        try {
            await onSubmit(data); // Call the parent handler which includes the fetchAPI call
            setNewspaperName('');
            setQuantity('');
            setReceiverId('');
            setStatus({ message: 'Distribution successful!', type: 'success' });
        } catch (err) {
            setStatus({ message: err.message, type: 'error' });
        } finally {
            setSubmitting(false);
        }
    };

    if (loadingUsers) return <LoadingSpinner />;
    if (!targetRole) return <AlertMessage message="Error: Invalid sender role for distribution." type="error" />;
    
    // Check if there are no receivers available
    if (receiverUsers.length === 0) {
        return <AlertMessage 
            message={`No users with the role '${getRoleDisplayName(targetRole)}' found to distribute to. Please register a subordinate first.`} 
            type="info" 
        />;
    }


    return (
        <div className="bg-white p-6 rounded-xl shadow-lg">
            <SectionTitle icon={Package}>Distribute Newspapers to {getRoleDisplayName(targetRole)}</SectionTitle>
            
            {status && <AlertMessage message={status.message} type={status.type} />}
            
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="newspaperName" className="block text-sm font-medium text-gray-700">Newspaper Name</label>
                    <input
                        id="newspaperName"
                        type="text"
                        value={newspaperName}
                        onChange={(e) => setNewspaperName(e.target.value)}
                        required
                        className="mt-1 w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                    />
                </div>
                <div>
                    <label htmlFor="quantity" className="block text-sm font-medium text-gray-700">Quantity</label>
                    <input
                        id="quantity"
                        type="number"
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        required
                        min="1"
                        className="mt-1 w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                    />
                </div>
                <div>
                    <label htmlFor="receiver" className="block text-sm font-medium text-gray-700">Receiver ({getRoleDisplayName(targetRole)})</label>
                    <select
                        id="receiver"
                        value={receiverId}
                        onChange={(e) => setReceiverId(e.target.value)}
                        required
                        className="mt-1 w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                    >
                        <option value="">Select a Receiver</option>
                        {receiverUsers.map(user => (
                            <option key={user._id} value={user._id}>{user.name} ({user.email})</option>
                        ))}
                    </select>
                </div>
                <Button type="submit" disabled={submitting || !receiverId || quantity <= 0} className="w-full">
                    {submitting ? 'Distributing...' : 'Distribute'}
                </Button>
            </form>
        </div>
    );
};

export default DistributionForm;