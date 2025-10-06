// src/components/modals/ReportUnsoldModal.js
import React, { useState } from 'react';
import LoadingSpinner from '../ui/LoadingSpinner';
import AlertMessage from '../ui/AlertMessage';
import Button from '../ui/Button';

// NOTE: fetchAPI must be imported from its new location
import { fetchAPI } from '../../api/fetchAPI';

const ReportUnsoldModal = ({ distribution, onClose, onUpdate, token }) => {
    const [unsoldQuantity, setUnsoldQuantity] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Use received_quantity if available, otherwise use sent quantity.
    const availableQuantity = distribution.received_quantity || distribution.quantity;

    const handleSubmit = async () => {
        setError(null);
        setLoading(true);
        try {
            if (Number(unsoldQuantity) > availableQuantity) {
                setError(`Unsold quantity cannot exceed the received quantity (${availableQuantity}).`);
                return;
            }
            await fetchAPI(`/newspapers/updateUnsold/${distribution._id}`, 'PATCH', {
                unsold_quantity: Number(unsoldQuantity)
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
                <h3 className="text-xl font-bold mb-4 text-indigo-600">Report Unsold Newspapers</h3>
                <p className="mb-2 text-gray-700">Newspaper: <span className="font-semibold">{distribution.newspaper_name}</span></p>
                <p className="mb-4 text-gray-700">Received Quantity: <span className="font-semibold">{availableQuantity}</span></p>

                <AlertMessage message={error} type="error" />

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Unsold Quantity</label>
                        <input
                            type="number"
                            value={unsoldQuantity}
                            onChange={(e) => setUnsoldQuantity(e.target.value)}
                            max={availableQuantity}
                            min="0"
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="Enter unsold quantity"
                        />
                    </div>
                </div>

                <div className="flex justify-end space-x-3 mt-6">
                    <Button variant="secondary" onClick={onClose} disabled={loading}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={loading}>
                        {loading ? <LoadingSpinner /> : 'Report Unsold'}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default ReportUnsoldModal;