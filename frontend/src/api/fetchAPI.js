// src/api/fetchAPI.js

// --- CONFIGURATION ---
const API_BASE_URL = 'http://localhost:5000/api'; // Assuming backend runs on port 5000 as per server.js

// --- UTILITIES ---

/**
 * Utility function for making authenticated API requests with optional retries.
 * Implements simple exponential backoff for resilience.
 */
export const fetchAPI = async (endpoint, method = 'GET', body = null, token = null) => {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = {
        'Content-Type': 'application/json',
        ... (token && { 'Authorization': `Bearer ${token}` })
    };

    const config = {
        method,
        headers,
        ... (body && { body: JSON.stringify(body) })
    };

    for (let attempt = 0; attempt < 3; attempt++) {
        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (response.ok) {
                return data.data || data;
            } else {
                // Throw error to be caught by catch block
                throw new Error(data.message || `API Error (${response.status})`);
            }
        } catch (error) {
            console.error(`API Request failed on attempt ${attempt + 1}:`, error.message);
            if (attempt === 2) throw error; // Re-throw final error
            // Wait with exponential backoff before retrying
            await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
        }
    }
};

export default fetchAPI; // Export as default for convenience, alongside named export