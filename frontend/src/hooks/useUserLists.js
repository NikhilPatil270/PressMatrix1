// src/hooks/useUserLists.js
import { useState, useEffect } from 'react';
// NOTE: Must import fetchAPI from its new location
import { fetchAPI } from '../api/fetchAPI'; 

export const useUserLists = (token, role) => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            // Determine which role list to fetch based on the current user's role
            let subordinateRole = '';
            if (role === 'manufacturer') subordinateRole = 'district_distributor';
            if (role === 'district_distributor') subordinateRole = 'area_distributor';
            if (role === 'area_distributor') subordinateRole = 'vendor';
            // Admin should fetch all users, handled differently by the backend, but we keep the logic here
            if (role === 'admin') subordinateRole = 'all'; 

            let endpoint = '';
            if (role === 'admin') {
                endpoint = '/users/'; // Get all users
            } else if (subordinateRole) {
                endpoint = `/users/role/${subordinateRole}`;
            }

            if (endpoint) {
                const result = await fetchAPI(endpoint, 'GET', null, token);
                setUsers(result);
            }
        } catch (err) {
            console.error("Failed to fetch user list:", err);
            setUsers([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token && role) {
            fetchUsers();
        }
    }, [token, role]);

    return { users, loading, refetch: fetchUsers };
};