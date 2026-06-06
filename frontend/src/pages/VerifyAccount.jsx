import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';
import { authAPI } from '../services/api';

export default function VerifyAccount() {
  const navigate = useNavigate();
  const { user, updateVerificationStatus } = useAuth();
  const [formData, setFormData] = useState({
    fullName: user?.fullname || '',
    phoneNumber: user?.phoneNumber || '',
    organization: '',
  });
  const [idProofFile, setIdProofFile] = useState(null);
  const [selfieFile, setSelfieFile] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState(
    user?.verificationStatus || 'not_verified'
  );

  // Sync verification status from user context
  useEffect(() => {
    if (user) {
      const status = user?.verificationStatus || 'not_verified';
      setVerificationStatus(status);
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0] || null;
    setIdProofFile(file);
  };

  const handleSelfieChange = (e) => {
    const file = e.target.files[0] || null;
    setSelfieFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Validate
    if (!formData.fullName || !formData.organization || !idProofFile || !selfieFile) {
      setError('Please fill in all fields and upload both ID proof and selfie.');
      setLoading(false);
      return;
    }

    try {
      // Build FormData for multipart upload
      const uploadData = new FormData();
      uploadData.append('organization', formData.organization);
      uploadData.append('idProof', idProofFile);
      uploadData.append('selfie', selfieFile);

      const response = await authAPI.verify(uploadData);

      // Update local auth state
      if (response.data?.user) {
        updateVerificationStatus('pending', {
          organization: formData.organization,
          submittedAt: new Date().toISOString(),
        });
      } else {
        updateVerificationStatus('pending');
      }

      setVerificationStatus('pending');
      alert('✅ Verification request submitted! Please wait for admin approval.');
    } catch (err) {
      setError(err.message || 'Failed to submit verification');
    } finally {
      setLoading(false);
    }
  };

  // Status: Verified
  if (verificationStatus === 'verified') {
    return (
      <DashboardLayout>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 max-w-2xl mx-auto text-center">
          <div className="text-5xl mb-4">✅</div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">You're Verified!</h2>
          <p className="text-gray-600 text-lg">Your account has been verified. You can now create drives and participate in community events.</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="mt-6 bg-teal-500 hover:bg-teal-600 text-white px-6 py-2.5 rounded-md font-medium transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </DashboardLayout>
    );
  }

  // Status: Rejected
  if (verificationStatus === 'rejected') {
    return (
      <DashboardLayout>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 max-w-2xl mx-auto text-center">
          <div className="text-5xl mb-4">❌</div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Verification Rejected</h2>
          <p className="text-gray-600 text-lg mb-6">Unfortunately, your verification request was rejected. You can reapply below.</p>
          <button
            onClick={() => setVerificationStatus('not_verified')}
            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2.5 rounded-md font-medium transition-colors"
          >
            Reapply for Verification
          </button>
        </div>
      </DashboardLayout>
    );
  }

  // Status: Pending
  if (verificationStatus === 'pending') {
    return (
      <DashboardLayout>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 max-w-2xl mx-auto text-center">
          <div className="text-5xl mb-4">⏳</div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Under Review</h2>
          <p className="text-gray-600 text-lg mb-4">Your verification request is being reviewed by our admin team.</p>
          <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-6">
            <p className="text-sm text-blue-700">
              <strong>Submitted on:</strong> {user?.verificationData?.submittedAt ? new Date(user.verificationData.submittedAt).toLocaleDateString() : 'Recently'}
            </p>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2.5 rounded-md font-medium transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </DashboardLayout>
    );
  }

  // Status: Not Verified - Show Form
  return (
    <DashboardLayout>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Verify Your Account</h2>
        <p className="text-gray-600 mb-6">Please provide your details and upload an ID proof for verification.</p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Full Name *
            </label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleInputChange}
              placeholder="Enter your full name"
              required
              disabled={loading}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Organization / College *
            </label>
            <input
              type="text"
              name="organization"
              value={formData.organization}
              onChange={handleInputChange}
              placeholder="Enter your organization or college name"
              required
              disabled={loading}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ID Proof (Aadhaar, Passport, etc.) *
            </label>
            <input
              type="file"
              onChange={handleFileChange}
              accept="image/*,.pdf"
              required
              disabled={loading}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
            />
            <p className="text-xs text-gray-500 mt-1">Upload an image or PDF of your ID proof</p>
            {idProofFile && (
              <p className="text-xs text-green-600 mt-1">✓ Selected: {idProofFile.name}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Selfie (Take Photo) *
            </label>
            <input
              type="file"
              onChange={handleSelfieChange}
              accept="image/*"
              capture="user"
              required
              disabled={loading}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
            />
            <p className="text-xs text-gray-500 mt-1">Use camera to take a selfie or upload a photo</p>
            {selfieFile && (
              <p className="text-xs text-green-600 mt-1">✓ Selected: {selfieFile.name}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-teal-500 hover:bg-teal-600 text-white px-6 py-2.5 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed w-full"
          >
            {loading ? 'Uploading & Submitting...' : 'Submit for Verification'}
          </button>
        </form>

        <div className="mt-6 p-4 bg-gray-50 rounded-md border border-gray-200">
          <p className="text-sm text-gray-600">
            <strong>Note:</strong> Your ID proof and selfie will be securely uploaded. Your verification request will be reviewed by our admin team. You'll be notified once approved.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}