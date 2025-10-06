// src/hooks/useDashboardData.js
import { useState, useEffect, useContext } from 'react';
// NOTE: Must import AuthContext and fetchAPI from their new locations
import AuthContext from '../context/AuthContext';
import { fetchAPI } from '../api/fetchAPI'; 

export const useDashboardData = (role, endpoint) => {
    const { token } = useContext(AuthContext);
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchData = async () => {
        setLoading(true);
        setError(null);
        if (!token) {
            setLoading(false);
            return;
        }
        try {
            const result = await fetchAPI(endpoint, 'GET', null, token);
            setData(result);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // The dependency array ensures it fetches when token/role/endpoint changes
        if (role && token) {
            fetchData();
        }
    }, [role, token, endpoint]);

    return { data, loading, error, refetch: fetchData };
};