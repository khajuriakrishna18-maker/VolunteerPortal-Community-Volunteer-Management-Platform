import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import AuthLayout from '../components/AuthLayout';
import { useAuth } from '../contexts/AuthContext';
// TODO: OTP functionality - commented out for future reintroduction
// import { otpAPI } from '../services/api';

export default function Register() {
  const navigate = useNavigate();
  const { register, login } = useAuth();
  const [formData, setFormData] = useState({
    fullname: '',
    email: '',
    password: '',
    phoneNumber: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // TODO: OTP functionality - commented out for future reintroduction
  // const [showOTP, setShowOTP] = useState(false);
  // const [otp, setOtp] = useState('');
  // const [registeredEmail, setRegisteredEmail] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await register(formData);

    setLoading(false);

    if (result.success) {
      // TODO: OTP functionality - commented out for future reintroduction
      // Show OTP verification form
      // setRegisteredEmail(result.email || formData.email);
      // setShowOTP(true);

      // Direct login after registration (bypassing OTP for now)
      const loginResult = await login({ email: formData.email, password: formData.password });
      if (loginResult.success) {
        navigate('/dashboard');
      } else {
        setError('Registration successful! Please login.');
        navigate('/login');
      }
    } else {
      setError(result.error || 'Registration failed');
    }
  };

  // TODO: OTP functionality - commented out for future reintroduction
  /*
  const handleOTPSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await otpAPI.verifyOTP(registeredEmail, otp);
      // Backend returns { success, data: { user, accessToken, refreshToken }, message }
      const { user, accessToken } = response.data || {};
      
      if (user) {
        // Update auth context
        const loginResult = await login({ email: registeredEmail, password: formData.password });
        if (loginResult.success) {
          navigate('/dashboard');
        } else {
          setError('Verification successful but login failed. Please login manually.');
          setShowOTP(false);
        }
      }
    } catch (err) {
      setError(err.message || 'Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setError('');
    setLoading(true);
    try {
      await otpAPI.resendOTP(registeredEmail);
      setError('');
      alert('OTP resent successfully! Please check your email.');
    } catch (err) {
      setError(err.message || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };
  */



  // TODO: OTP functionality - commented out for future reintroduction
  /*
  if (showOTP) {
    return (
      <AuthLayout
        title="Verify your email"
        subtitle="We've sent a verification code to your email"
      >
        <form onSubmit={handleOTPSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Enter OTP
            </label>
            <input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="Enter 6-digit OTP"
              maxLength="6"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent text-center text-lg tracking-widest"
            />
            <p className="text-xs text-gray-500 mt-1">
              OTP sent to: {registeredEmail}
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || otp.length !== 6}
            className="w-full bg-teal-500 hover:bg-teal-600 text-white font-medium py-2.5 px-4 rounded-md transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Verifying...' : 'Verify OTP'}
          </button>

          <div className="text-center">
            <button
              type="button"
              onClick={handleResendOTP}
              disabled={loading}
              className="text-sm text-teal-500 hover:text-teal-600 font-medium disabled:opacity-50"
            >
              Resend OTP
            </button>
          </div>

          <p className="text-center text-sm text-gray-600">
            <button
              type="button"
              onClick={() => setShowOTP(false)}
              className="text-teal-500 hover:text-teal-600 font-medium"
            >
              Back to registration
            </button>
          </p>
        </form>
      </AuthLayout>
    );
  }
  */

  return (
    <AuthLayout
      title="Create an account"
      subtitle="Join as a volunteer, panchayat official, or organizer"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
            {error}
          </div>
        )}

        {/* Full Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Full name
          </label>
          <input
            type="text"
            name="fullname"
            value={formData.fullname}
            onChange={handleChange}
            placeholder="Your full name"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
          />
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="you@example.com"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
          />
        </div>

        {/* Phone Number */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Phone Number
          </label>
          <input
            type="tel"
            name="phoneNumber"
            value={formData.phoneNumber}
            onChange={handleChange}
            placeholder="10-digit phone number"
            pattern="[6-9][0-9]{9}"
            maxLength="10"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
          />
          <p className="text-xs text-gray-500 mt-1">
            Must be 10 digits starting with 6, 7, 8, or 9
          </p>
        </div>

        {/* Password */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Password
          </label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Create a password"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-teal-500 hover:bg-teal-600 text-white font-medium py-2.5 px-4 rounded-md transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Creating account...' : 'Create account'}
        </button>

        {/* Sign in Link */}
        <p className="text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="text-teal-500 hover:text-teal-600 font-medium">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
