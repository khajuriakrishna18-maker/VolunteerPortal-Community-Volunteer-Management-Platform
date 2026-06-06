import { Link } from 'react-router-dom';
import logo from '../assets/logo.png';

export default function AuthLayout({ children, title, subtitle }) {
    return (
        <div className="min-h-screen flex">
            {/* Left Section - Branding */}
            <div className="hidden lg:flex lg:w-1/2 bg-gray-50 flex-col justify-center px-16">
                <div className="max-w-md">
                    <h1 className="text-3xl font-bold text-gray-900 mb-6">PulseUp</h1>
                    <p className="text-gray-600 mb-8">
                        List, discover and join community drives organized by Panchayats and local organizers.
                    </p>
                    <ul className="space-y-4 text-gray-700">
                        <li className="flex items-start">
                            <span className="mr-2">•</span>
                            <span>Easy drive creation for Panchayat officials</span>
                        </li>
                        <li className="flex items-start">
                            <span className="mr-2">•</span>
                            <span>One-click sign-up for volunteers</span>
                        </li>
                        <li className="flex items-start">
                            <span className="mr-2">•</span>
                            <span>Track status, share photos and outcomes</span>
                        </li>
                    </ul>
                </div>
            </div>

            <div className="flex-1 flex flex-col justify-center px-6 py-12 relative">
                <div className="absolute top-6 left-6">
                    <Link to="/" className="flex items-center text-gray-600 hover:text-teal-600 font-medium transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        Back to Home
                    </Link>
                </div>
                <div className="w-full max-w-md mx-auto">
                    {/* Logo */}
                    <div className="mb-8">
                        <div className="flex items-center mb-3">
                            <img src={logo} alt="PulseUp" className="w-12 h-12 mr-3" />
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">PulseUp</h2>
                                <p className="text-sm text-gray-500">Community Drives for Local Impact</p>
                            </div>
                        </div>
                    </div>

                    {/* Form Card */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">{title}</h3>
                        {subtitle && <p className="text-gray-600 mb-6">{subtitle}</p>}
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
}
