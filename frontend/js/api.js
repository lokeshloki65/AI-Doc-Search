// API configuration and helper functions

const API_BASE_URL = 'http://localhost:8000';

// Helper function to make API calls with credentials
async function apiCall(endpoint, options = {}) {
    const defaultOptions = {
        credentials: 'include', // Include cookies for session
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        }
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...defaultOptions,
        ...options
    });

    return response;
}

// Get current user info
async function getCurrentUser() {
    try {
        const response = await apiCall('/api/me');
        if (response.ok) {
            return await response.json();
        }
        return null;
    } catch (error) {
        console.error('Error getting current user:', error);
        return null;
    }
}

// Logout function
async function logout() {
    try {
        await apiCall('/api/logout', { method: 'POST' });
        localStorage.removeItem('sessionId');
        window.location.href = 'index.html';
    } catch (error) {
        console.error('Error logging out:', error);
    }
}