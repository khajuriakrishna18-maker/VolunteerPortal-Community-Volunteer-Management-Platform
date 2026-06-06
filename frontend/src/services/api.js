// Base URL for API - update this based on your backend port
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5100/api/v1';

// Log API base URL in development for debugging
if (import.meta.env.DEV) {
    console.log('API Base URL:', API_BASE_URL);
}

// Helper function to handle API requests
async function apiRequest(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;

    const config = {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        },
        credentials: 'include', // Important for cookies
    };

    try {
        const response = await fetch(url, config);

        // Check if response is JSON
        const contentType = response.headers.get('content-type');
        let data;

        if (contentType && contentType.includes('application/json')) {
            data = await response.json();
        } else {
            // If not JSON, get text response
            const text = await response.text();
            throw new Error(text || `Server returned ${response.status} ${response.statusText}`);
        }

        if (!response.ok) {
            // Backend returns { success, message, errors } format
            throw new Error(data.message || `Server error: ${response.status} ${response.statusText}`);
        }

        // Backend returns { success, data, message } format
        return data;
    } catch (error) {
        // Handle network errors
        if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
            console.error('Network Error: Could not connect to backend server. Make sure the backend is running on', API_BASE_URL);
            throw new Error('Failed to connect to server. Please check if the backend server is running.');
        }

        // Re-throw if it's already an Error with a message
        if (error instanceof Error) {
            console.error('API Error:', error.message);
            throw error;
        }

        // Otherwise wrap in Error
        console.error('API Error:', error);
        throw new Error(error.message || 'An unexpected error occurred');
    }
}

// Auth API
export const authAPI = {
    register: async (userData) => {
        return apiRequest('/users/register', {
            method: 'POST',
            body: JSON.stringify(userData),
        });
    },

    login: async (credentials) => {
        return apiRequest('/users/login', {
            method: 'POST',
            body: JSON.stringify(credentials),
        });
    },

    logout: async () => {
        return apiRequest('/users/logout', {
            method: 'POST',
        });
    },

    changePassword: async (passwords) => {
        return apiRequest('/users/change-password', {
            method: 'POST',
            body: JSON.stringify(passwords),
        });
    },

    verify: async (formData) => {
        // FormData for file uploads — do NOT set Content-Type header,
        // the browser auto-sets it with the correct multipart boundary
        const url = `${API_BASE_URL}/verify/submit`;
        const response = await fetch(url, {
            method: 'POST',
            body: formData,
            credentials: 'include',
        });

        const contentType = response.headers.get('content-type');
        let data;
        if (contentType && contentType.includes('application/json')) {
            data = await response.json();
        } else {
            const text = await response.text();
            throw new Error(text || `Server returned ${response.status}`);
        }

        if (!response.ok) {
            throw new Error(data.message || `Server error: ${response.status}`);
        }

        return data;
    },
};

// Drive API
export const driveAPI = {
    // Get all active drives
    getActiveDrives: async () => {
        return apiRequest('/drives/active');
    },

    // Get all drives
    getAllDrives: async () => {
        return apiRequest('/drives/all');
    },

    // Get drive by ID
    getDriveById: async (driveId) => {
        return apiRequest(`/drives/${driveId}`);
    },

    // Create new drive
    createDrive: async (driveData) => {
        return apiRequest('/drives/create', {
            method: 'POST',
            body: JSON.stringify(driveData),
        });
    },

    // Update drive
    updateDrive: async (driveId, driveData) => {
        return apiRequest(`/drives/${driveId}/update`, {
            method: 'PATCH',
            body: JSON.stringify(driveData),
        });
    },

    // Delete drive
    deleteDrive: async (driveId) => {
        return apiRequest(`/drives/${driveId}/delete`, {
            method: 'DELETE',
        });
    },

    // Join drive
    joinDrive: async (driveId) => {
        return apiRequest(`/drives/${driveId}/join`, {
            method: 'POST',
        });
    },

    // Leave drive
    leaveDrive: async (driveId) => {
        return apiRequest(`/drives/${driveId}/leave`, {
            method: 'POST',
        });
    },

    // Get user's active drives
    getMyActiveDrives: async () => {
        return apiRequest('/drives/my/active');
    },

    // Get user's drive history
    getMyDriveHistory: async () => {
        return apiRequest('/drives/my/history');
    },

    // Get drives created by user
    getMyCreatedDrives: async () => {
        return apiRequest('/drives/my/created');
    },

    // Get count of drives joined by user
    getMyDrivesCount: async () => {
        return apiRequest('/drives/my/count');
    },

    // Search active drives by location
    searchDrivesByLocation: async (location) => {
        return apiRequest(`/drives/search?location=${encodeURIComponent(location)}`);
    },

    // Complete a drive
    completeDrive: async (driveId, completionData) => {
        return apiRequest(`/drives/${driveId}/complete`, {
            method: 'PUT',
            body: JSON.stringify(completionData),
        });
    },

    // Get user's completed drives
    getMyCompletedDrives: async () => {
        return apiRequest('/drives/my/completed');
    },
};

// Admin Verification API
export const adminVerificationAPI = {
    getUnverifiedUsers: async () => {
        return apiRequest('/verify/unverified', {
            method: 'GET',
        });
    },
    verifyUsers: async (userIds) => {
        return apiRequest('/verify/verify', {
            method: 'POST',
            body: JSON.stringify({ userIds }),
        });
    },
    rejectUsers: async (userIds) => {
        return apiRequest('/verify/reject', {
            method: 'POST',
            body: JSON.stringify({ userIds }),
        });
    },
};

// TODO: OTP functionality - commented out for future reintroduction
/*
// OTP API
export const otpAPI = {
    // Send verification OTP
    sendOTP: async (email, fullname) => {
        return apiRequest('/otp/send', {
            method: 'POST',
            body: JSON.stringify({ email, fullname }),
        });
    },

    // Verify OTP
    verifyOTP: async (email, otp) => {
        return apiRequest('/otp/verify', {
            method: 'POST',
            body: JSON.stringify({ email, otp }),
        });
    },

    // Resend OTP
    resendOTP: async (email) => {
        return apiRequest('/otp/resend', {
            method: 'POST',
            body: JSON.stringify({ email }),
        });
    },
};
*/
