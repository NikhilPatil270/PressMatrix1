// src/components/modals/UpdateStatusModal.js
import React, { useState } from 'react';
import LoadingSpinner from '../ui/LoadingSpinner';
import AlertMessage from '../ui/AlertMessage';
import Button from '../ui/Button';

// NOTE: fetchAPI must be imported from its new location
import { fetchAPI } from '../../api/fetchAPI'; 

const UpdateStatusModal = ({ distribution, onClose, onUpdate, token }) => {
    // Initialize with existing data, using 'delivered' as a common starting point if status is undefined.
    const [status, setStatus] = useState(distribution.status || 'delivered');
    const [receivedQuantity, setReceivedQuantity] = useState(distribution.received_quantity || distribution.quantity);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async () => {
        setError(null);
        setLoading(true);
        try {
            await fetchAPI(`/newspapers/updateStatus/${distribution._id}`, 'PATCH', {
                status,
                received_quantity: Number(receivedQuantity)
            }, token);
            onUpdate(); // Call refetch in parent
            onClose();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6">
                <h3 className="text-xl font-bold mb-4 text-indigo-600">Update Distribution Status</h3>
                <p className="mb-2 text-gray-700">Newspaper: <span className="font-semibold">{distribution.newspaper_name}</span></p>
                <p className="mb-4 text-gray-700">Sent Quantity: <span className="font-semibold">{distribution.quantity}</span></p>

                <AlertMessage message={error} type="error" />

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                        >
                            {['distributed', 'delivered', 'cancelled'].map(s => (
                                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Received Quantity</label>
                        <input
                            type="number"
                            value={receivedQuantity}
                            onChange={(e) => setReceivedQuantity(e.target.value)}
                            max={distribution.quantity}
                            min="0"
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="Received Quantity"
                            disabled={status === 'cancelled'}
                        />
                    </div>
                </div>

                <div className="flex justify-end space-x-3 mt-6">
                    <Button variant="secondary" onClick={onClose} disabled={loading}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={loading}>
                        {loading ? <LoadingSpinner /> : 'Update Status'}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default UpdateStatusModal;