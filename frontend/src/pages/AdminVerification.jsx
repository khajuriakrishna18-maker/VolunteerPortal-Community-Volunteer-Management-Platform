import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { adminVerificationAPI } from '../services/api';

export default function AdminVerification() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminVerificationAPI.getUnverifiedUsers();
      // Expecting { success: true, data: { UnverifiedUsers: [...] }, message: ... }
      if (response && response.data && response.data.UnverifiedUsers) {
        setRequests(response.data.UnverifiedUsers);
      } else {
        setRequests([]);
      }
    } catch (err) {
      console.error("Failed to fetch unverified users", err);
      // The backend roleChecks middleware will throw 403 or 401 here if not an admin.
      // We purposefully don't check roles before fetching per requirements, deferring safely to the API.
      setError(err.message || "Failed to load verification requests. You may not have permission.");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (userId, name) => {
    try {
      await adminVerificationAPI.verifyUsers([userId]);
      alert(`✅ User ${name || 'User'} has been verified!`);
      // Removing the verified user from the local state list immediately
      setRequests(currentReqs => currentReqs.filter(req => req._id !== userId));
    } catch (err) {
      console.error("Failed to verify user", err);
      alert("❌ Failed to verify user: " + (err.message || "Unknown error"));
    }
  };

  const handleReject = async (userId, name) => {
    if (!confirm(`Are you sure you want to reject ${name || 'this user'}?`)) return;
    try {
      await adminVerificationAPI.rejectUsers([userId]);
      alert(`❌ User ${name || 'User'} has been rejected.`);
      setRequests(currentReqs => currentReqs.filter(req => req._id !== userId));
    } catch (err) {
      console.error("Failed to reject user", err);
      alert("❌ Failed to reject user: " + (err.message || "Unknown error"));
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Verification Requests</h1>
            <p className="text-gray-600 mt-1">Review and approve user verification requests</p>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm font-medium text-blue-900">
              Pending: <span className="text-2xl font-bold">{requests.length}</span>
            </p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 border border-red-200 rounded-md">
            <p className="font-semibold text-lg">Access Denied / Error</p>
            <p className="mt-1">{error}</p>
            <button
               onClick={() => navigate('/dashboard')}
               className="mt-4 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md font-medium"
            >
              Back to Dashboard
            </button>
          </div>
        )}

        {/* Empty State */}
        {requests.length === 0 && !loading && !error && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
            <div className="text-5xl mb-4">📋</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Pending Requests</h3>
            <p className="text-gray-600">All users have been verified or there are no unverified users.</p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <p className="text-gray-600 font-medium">Loading verification requests...</p>
          </div>
        )}

        {/* Requests List */}
        {!loading && requests.length > 0 && !error && (
          <div className="grid gap-4">
            {requests.map((request) => (
              <div key={request._id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                {/* User Info */}
                <div className="mb-4 pb-4 border-b border-gray-200">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{request.fullname || 'No Name Provided'}</h3>
                      <p className="text-sm text-gray-600">{request.email}</p>
                    </div>
                    <span className={`inline-block text-xs font-semibold px-3 py-1 rounded ${
                      request.verificationStatus === 'pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {request.verificationStatus === 'pending' ? '⏳ Pending Review' : 'Unverified Account'}
                    </span>
                  </div>
                </div>

                {/* Account Details */}
                <div className="grid grid-cols-2 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-xs text-gray-500 font-medium uppercase">Role</p>
                    <p className="text-sm text-gray-900 font-medium mt-1">{request.role}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 font-medium uppercase">Joined</p>
                    <p className="text-sm text-gray-900 font-medium mt-1">
                      {request.createdAt ? new Date(request.createdAt).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                  {request.organization && (
                    <div>
                      <p className="text-xs text-gray-500 font-medium uppercase">Organization</p>
                      <p className="text-sm text-gray-900 font-medium mt-1">{request.organization}</p>
                    </div>
                  )}
                  {request.phoneNumber && (
                    <div>
                      <p className="text-xs text-gray-500 font-medium uppercase">Phone</p>
                      <p className="text-sm text-gray-900 font-medium mt-1">{request.phoneNumber}</p>
                    </div>
                  )}
                </div>

                {/* Uploaded Documents */}
                {(request.idProofUrl || request.selfieUrl) && (
                  <div className="mb-4 p-4 bg-blue-50 border border-blue-100 rounded-lg">
                    <p className="text-xs text-blue-700 font-semibold uppercase mb-3">Uploaded Documents</p>
                    <div className="grid grid-cols-2 gap-4">
                      {request.idProofUrl && (
                        <div>
                          <p className="text-xs text-gray-600 mb-1">ID Proof</p>
                          <a href={request.idProofUrl} target="_blank" rel="noopener noreferrer">
                            <img src={request.idProofUrl} alt="ID Proof" className="w-full h-32 object-cover rounded border border-gray-200 hover:opacity-80 transition-opacity" />
                          </a>
                        </div>
                      )}
                      {request.selfieUrl && (
                        <div>
                          <p className="text-xs text-gray-600 mb-1">Selfie</p>
                          <a href={request.selfieUrl} target="_blank" rel="noopener noreferrer">
                            <img src={request.selfieUrl} alt="Selfie" className="w-full h-32 object-cover rounded border border-gray-200 hover:opacity-80 transition-opacity" />
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => handleApprove(request._id, request.fullname)}
                    className="flex-1 bg-green-500 hover:bg-green-600 text-white font-medium py-2 px-4 rounded-md transition-colors"
                  >
                    ✓ Verify Account
                  </button>
                  <button
                    onClick={() => handleReject(request._id, request.fullname)}
                    className="flex-1 bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-md transition-colors"
                  >
                    ✕ Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
