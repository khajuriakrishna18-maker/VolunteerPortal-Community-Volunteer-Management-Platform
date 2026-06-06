import { useState } from 'react';
import { driveAPI } from '../services/api';

export default function CompletionModal({ drive, isOpen, onClose, onComplete }) {
  const [formData, setFormData] = useState({
    completionReport: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  if (!isOpen || !drive) return null;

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

    try {
      // Prepare completion data
      const completionData = {
        completionReport: formData.completionReport,
        completionProof: [], // Optional: add file uploads later
      };

      await driveAPI.completeDrive(drive._id, completionData);
      setSuccessMessage('Drive completed successfully!');
      
      // Reset form
      setFormData({ completionReport: '' });
      
      // Call the onComplete callback
      setTimeout(() => {
        onComplete();
        onClose();
      }, 1500);
    } catch (err) {
      setError(err.message || 'Failed to complete drive');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="border-b border-gray-200 p-6">
          <h2 className="text-2xl font-bold text-gray-900">Complete Drive</h2>
          <p className="text-gray-600 text-sm mt-1">{drive.title}</p>
        </div>

        {/* Content */}
        <div className="p-6">
          {successMessage && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md mb-4">
              {successMessage}
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Confirmation */}
            <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
              <p className="text-sm text-blue-900">
                <strong>Note:</strong> Once completed, volunteers cannot join this drive anymore.
              </p>
            </div>

            {/* Volunteers Count */}
            <div className="bg-gray-50 rounded-md p-4">
              <p className="text-sm text-gray-600">
                <strong>Volunteers Participated:</strong> {drive.volunteers?.length || 0} / {drive.volunteersNeeded}
              </p>
            </div>

            {/* Completion Report */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Completion Report
              </label>
              <textarea
                name="completionReport"
                value={formData.completionReport}
                onChange={handleChange}
                placeholder="Describe the outcome, impact, and any additional details about the drive completion..."
                required
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">
                This report will be visible to all volunteers who participated.
              </p>
            </div>

            {/* Info Section */}
            <div className="bg-gray-50 rounded-md p-4">
              <p className="text-sm text-gray-600">
                <strong>Drive Status:</strong> {drive.status === 'active' ? 'Active' : drive.status}
              </p>
              <p className="text-sm text-gray-600 mt-2">
                <strong>Created:</strong> {new Date(drive.createdAt).toLocaleDateString()}
              </p>
              {drive.expirationDate && (
                <p className="text-sm text-gray-600 mt-2">
                  <strong>Expiration Date:</strong> {new Date(drive.expirationDate).toLocaleDateString()}
                </p>
              )}
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="flex-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 font-medium transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Completing...' : 'Complete Drive'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
