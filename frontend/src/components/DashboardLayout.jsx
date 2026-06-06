import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { driveAPI, authAPI } from '../services/api';
import logo from '../assets/logo.png';

export default function DashboardLayout({ children }) {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const [drivesCount, setDrivesCount] = useState({ drivesJoined: 0, activeDrives: 0, drivesCreated: 0 });
    const [loading, setLoading] = useState(true);

    // Force light mode - remove dark class if it exists
    useEffect(() => {
        document.documentElement.classList.remove('dark');
        localStorage.removeItem('darkMode');
    }, []);

    useEffect(() => {
        const fetchDrivesCount = async () => {
            try {
                const response = await driveAPI.getMyDrivesCount();
                if (response.data) {
                    setDrivesCount(response.data);
                }
            } catch (error) {
                console.error('Failed to fetch drives count:', error);
            } finally {
                setLoading(false);
            }
        };

        if (user) {
            fetchDrivesCount();
        }
    }, [user]);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };



    return (
        <div className="min-h-screen bg-gray-50">
            {/* Top Navigation */}
            <nav className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    {/* Logo */}
                    <Link to="/" className="flex items-center">
                        <img src={logo} alt="PulseUp" className="w-10 h-10 mr-2" />
                        <div>
                            <h1 className="font-bold text-gray-900">PulseUp</h1>
                            <p className="text-xs text-gray-500">Community Drives for Local Impact</p>
                        </div>
                    </Link>

                    {/* User Menu */}
                    <div className="flex items-center gap-4">


                        {user?.verificationStatus === 'verified' ? (
                            <span className="text-sm text-green-600 font-medium">✅ Verified</span>
                        ) : user?.verificationStatus === 'pending' ? (
                            <span className="text-sm text-yellow-600 font-medium">⏳ Pending</span>
                        ) : null}
                        <button
                            onClick={handleLogout}
                            className="text-sm text-gray-600 hover:text-gray-900"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </nav>

            {/* Main Content Area */}
            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="flex gap-6">
                    {/* Sidebar - Only show functionality based on auth status */}
                    <aside className="w-64 flex-shrink-0 hidden md:block">
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                            {/* User Info */}
                            <div className="mb-6 pb-4 border-b border-gray-200">
                                <p className="text-xs text-gray-500 mb-1">Signed in as</p>
                                <p className="font-semibold text-gray-900">{user?.fullname || 'User'}</p>
                                <p className="text-xs text-gray-500">{user?.email || ''}</p>
                                {user?.verificationStatus === 'verified' && (
                                    <p className="text-xs text-green-600 font-medium mt-2">✅ Verified</p>
                                )}
                                {user?.verificationStatus === 'pending' && (
                                    <p className="text-xs text-yellow-600 font-medium mt-2">⏳ Verification Pending</p>
                                )}
                                {user?.verificationStatus === 'rejected' && (
                                    <p className="text-xs text-red-600 font-medium mt-2">❌ Verification Rejected</p>
                                )}
                                {user?.role === 'admin' && (
                                    <p className="text-xs text-purple-600 font-medium mt-2">👑 Admin</p>
                                )}
                            </div>

                            {/* Navigation */}
                            <nav className="space-y-1">
                                {user && (
                                    <Link
                                        to="/dashboard"
                                        className="block px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-md font-medium"
                                    >
                                        Dashboard
                                    </Link>
                                )}
                                <Link
                                    to="/events"
                                    className="block px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-md"
                                >
                                    Ongoing Events
                                </Link>
                                <Link
                                    to="/my-events"
                                    className="block px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-md"
                                >
                                    My Events
                                </Link>
                                <Link
                                    to="/create-drive"
                                    className="block px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-md"
                                >
                                    Create Drive
                                </Link>
                                {user?.role === 'admin' && (
                                    <Link
                                        to="/admin/verification"
                                        className="block px-3 py-2 text-purple-600 hover:bg-purple-50 rounded-md font-medium border border-purple-200 rounded mt-2"
                                    >
                                        👑 Admin Panel
                                    </Link>
                                )}
                            </nav>

                            {/* Stats */}
                            {user && (
                                <div className="mt-6 pt-4 border-t border-gray-200 text-sm text-gray-600">
                                    <p>Drives joined: <span className="font-semibold">
                                        {loading ? '...' : drivesCount.drivesJoined}
                                    </span></p>
                                    <p>Active drives: <span className="font-semibold">
                                        {loading ? '...' : drivesCount.activeDrives}
                                    </span></p>
                                    <p>Drives created: <span className="font-semibold">
                                        {loading ? '...' : drivesCount.drivesCreated}
                                    </span></p>
                                </div>
                            )}

                            {!user && (
                                <div className="mt-6 pt-4 border-t border-gray-200 text-sm text-gray-600">
                                    <p className="mb-2">Join us to make a difference!</p>
                                    <Link to="/register" className="block text-center w-full bg-teal-50 text-teal-700 hover:bg-teal-100 py-2 rounded-md font-medium transition-colors">
                                        Join Now
                                    </Link>
                                </div>
                            )}
                        </div>
                    </aside>

                    {/* Main Content */}
                    <main className="flex-1">
                        {children}
                    </main>
                </div>
            </div>
        </div>
    );
}
