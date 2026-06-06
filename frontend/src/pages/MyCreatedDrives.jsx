import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { driveAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import CompletionModal from '../components/CompletionModal';
import DriveCompletionProof from '../components/DriveCompletionProof';

export default function MyCreatedDrives() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [drives, setDrives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDrive, setSelectedDrive] = useState(null);
  const [isCompletionModalOpen, setIsCompletionModalOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all'); // 'all', 'active', 'completed'

  useEffect(() => {
    fetchMyCreatedDrives();
  }, []);

  const fetchMyCreatedDrives = async () => {
    try {
      setLoading(true);
      const response = await driveAPI.getMyCreatedDrives();
      setDrives(response.data || []);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to load your created drives');
      setDrives([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDrive = async (driveId) => {
    if (!confirm('Are you sure you want to delete this drive? This action cannot be undone.')) return;

    try {
      await driveAPI.deleteDrive(driveId);
      setDrives(drives.filter(d => d._id !== driveId));
    } catch (err) {
      alert(err.message || 'Failed to delete drive');
    }
  };

  const handleEditDrive = (driveId) => {
    navigate(`/edit-drive/${driveId}`);
  };

  const handleCompleteDrive = (drive) => {
    setSelectedDrive(drive);
    setIsCompletionModalOpen(true);
  };

  const handleClosingCompletionModal = () => {
    setIsCompletionModalOpen(false);
    setSelectedDrive(null);
  };

  const handleDriveCompleted = () => {
    // Refresh the drives list after completion
    fetchMyCreatedDrives();
  };

  const getStatusBadge = (drive) => {
    switch (drive.status) {
      case 'completed':
        return (
          <span className="inline-block px-3 py-1 bg-gray-200 text-gray-800 text-xs font-semibold rounded-full">
            ✓ Completed
          </span>
        );
      case 'pending_verification':
        return (
          <span className="inline-block px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-semibold rounded-full">
            ⏳ Pending Review
          </span>
        );
      case 'active':
        return (
          <span className="inline-block px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">
            ● Active
          </span>
        );
      default:
        return null;
    }
  };

  const filteredDrives = drives.filter(drive => {
    if (filterStatus === 'all') return true;
    return drive.status === filterStatus;
  });

  return (
    <DashboardLayout>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">My Created Drives</h2>
          <button
            onClick={() => navigate('/create-drive')}
            className="bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded-md font-medium transition-colors"
          >
            + Create Drive
          </button>
        </div>

        {/* Filter Buttons */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setFilterStatus('all')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              filterStatus === 'all'
                ? 'bg-teal-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All ({drives.length})
          </button>
          <button
            onClick={() => setFilterStatus('active')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              filterStatus === 'active'
                ? 'bg-green-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Active ({drives.filter(d => d.status === 'active').length})
          </button>
          <button
            onClick={() => setFilterStatus('completed')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              filterStatus === 'completed'
                ? 'bg-gray-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Completed ({drives.filter(d => d.status === 'completed').length})
          </button>
        </div>

        {loading && (
          <p className="text-gray-500 text-center py-8">Loading your created drives...</p>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4">
            {error}
          </div>
        )}

        <div className="space-y-4">
          {!loading && filteredDrives.length === 0 && !error && (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">
                {filterStatus === 'all' 
                  ? "You haven't created any drives yet" 
                  : `No ${filterStatus} drives found`}
              </p>
              <button
                onClick={() => navigate('/create-drive')}
                className="bg-teal-500 hover:bg-teal-600 text-white px-6 py-2 rounded-md font-medium transition-colors"
              >
                Create Your First Drive
              </button>
            </div>
          )}

          {filteredDrives.map((drive) => (
            <div key={drive._id} className="border border-gray-200 rounded-lg p-5 hover:border-gray-300 transition-colors">
              {/* Completion Proof Section */}
              {drive.status === 'completed' && (
                <div className="mb-4">
                  <DriveCompletionProof drive={drive} />
                </div>
              )}

              {/* Drive Info */}
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-900 text-lg">{drive.title}</h3>
                  <p className="text-sm text-gray-500 mt-1">{drive.location}</p>
                  <p className="text-sm text-gray-600 mt-2">{drive.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusBadge(drive)}
                </div>
              </div>

              {/* Drive Stats */}
              <div className="grid grid-cols-2 gap-3 text-sm text-gray-600 mb-4">
                <div>
                  <span className="font-medium">Volunteers:</span> {drive.volunteers?.length || 0} / {drive.volunteersNeeded}
                </div>
                <div>
                  <span className="font-medium">Status:</span> {drive.status === 'active' ? 'Active' : drive.status === 'completed' ? 'Completed' : 'Pending'}
                </div>
                <div>
                  <span className="font-medium">Created:</span> {new Date(drive.createdAt).toLocaleDateString()}
                </div>
                <div>
                  <span className="font-medium">Expires:</span> {new Date(drive.expirationDate).toLocaleDateString()}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-3 border-t border-gray-100">
                {drive.status === 'active' && (
                  <>
                    <button
                      onClick={() => handleCompleteDrive(drive)}
                      className="px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-md text-sm font-medium transition-colors"
                    >
                      ✓ Complete Drive
                    </button>
                    <button
                      onClick={() => handleEditDrive(drive._id)}
                      className="px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-md text-sm font-medium transition-colors"
                    >
                      Edit
                    </button>
                  </>
                )}
                <button
                  onClick={() => handleDeleteDrive(drive._id)}
                  className="px-4 py-2 text-red-600 hover:text-red-700 text-sm font-medium transition-colors ml-auto"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Completion Modal */}
      <CompletionModal
        drive={selectedDrive}
        isOpen={isCompletionModalOpen}
        onClose={handleClosingCompletionModal}
        onComplete={handleDriveCompleted}
      />
    </DashboardLayout>
  );
}
