import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

// Helper to ensure user has verification fields
const initializeUserVerification = (userData) => {
    // Map the backend's `isVerified` boolean to a verificationStatus string
    let verificationStatus = userData?.verificationStatus || 'not_verified';
    if (userData?.isVerified === true && verificationStatus === 'not_verified') {
        verificationStatus = 'verified';
    }

    return {
        ...userData,
        verificationStatus,
        verificationData: userData?.verificationData || null,
        role: userData?.role || 'user'
    };
};

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Initialize: check if user data is in localStorage
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            const userData = JSON.parse(storedUser);
            const initializedUser = initializeUserVerification(userData);
            setUser(initializedUser);
        }
        setLoading(false);
    }, []);

    const register = async (userData) => {
        try {
            const response = await authAPI.register(userData);
            // Backend returns { success, data: { user, email }, message }
            let newUser = response.data?.user || response.data;
            newUser = initializeUserVerification(newUser);
            if (newUser) {
                setUser(newUser);
                localStorage.setItem('user', JSON.stringify(newUser));
            }
            return { 
                success: true, 
                user: newUser,
                email: response.data?.email || userData.email,
                message: response.message 
            };
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    const login = async (credentials) => {
        try {
            const response = await authAPI.login(credentials);
            // Backend returns { success, data: { user, accessToken, refreshToken }, message }
            let userData = response.data?.user || {};
            userData = initializeUserVerification(userData);

            if (userData) {
                setUser(userData);
                localStorage.setItem("user", JSON.stringify(userData));
                const accessToken = response.data?.accessToken;
                if (accessToken) {
                    localStorage.setItem("accessToken", accessToken);
                }
            }

            return { success: true, user: userData };
        } catch (error) {
            return { success: false, error: error.message };
        }
    };


    const logout = async () => {
        try {
            await authAPI.logout();
            setUser(null);
            localStorage.removeItem('user');
            localStorage.removeItem('accessToken');
            return { success: true };
        } catch (error) {
            // Even if API fails, clear local state
            setUser(null);
            localStorage.removeItem('user');
            localStorage.removeItem('accessToken');
            return { success: false, error: error.message };
        }
    };

    const updateVerificationStatus = (status, verificationData = null) => {
        if (user) {
            const updatedUser = {
                ...user,
                verificationStatus: status,
                verificationData: verificationData,
            };
            setUser(updatedUser);
            localStorage.setItem('user', JSON.stringify(updatedUser));
        }
    };

    const value = {
        user,
        loading,
        register,
        login,
        logout,
        updateVerificationStatus,
        isAuthenticated: !!user,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
