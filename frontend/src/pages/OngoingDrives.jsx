import { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { driveAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export default function OngoingDrives() {
  const { user } = useAuth();
  const [drives, setDrives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchActiveDrives();
  }, []);

  const fetchActiveDrives = async () => {
    try {
      setLoading(true);
      const response = await driveAPI.getActiveDrives();
      setDrives(response.data || []);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to load drives');
      setDrives([]);
    } finally {
      setLoading(false);
    }
  };

  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) {
      fetchActiveDrives();
      return;
    }

    try {
      setLoading(true);
      const response = await driveAPI.searchDrivesByLocation(searchTerm);
      setDrives(response.data || []);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to search drives');
      setDrives([]);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinDrive = async (driveId) => {
    try {
      await driveAPI.joinDrive(driveId);
      // Refresh list based on current view (search or all)
      if (searchTerm.trim()) {
        const response = await driveAPI.searchDrivesByLocation(searchTerm);
        setDrives(response.data || []);
      } else {
        fetchActiveDrives();
      }
    } catch (err) {
      alert(err.message || 'Failed to join drive');
    }
  };

  const isDriveFull = (drive) => {
    return (drive.volunteers?.length || 0) >= drive.volunteersNeeded;
  };

  const isUserJoined = (drive) => {
    if (!user || !drive.volunteers) return false;
    return drive.volunteers.some(volunteer =>
      (typeof volunteer === 'object' ? volunteer._id : volunteer) === user._id
    );
  };

  return (
    <DashboardLayout>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Ongoing Events</h2>
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              placeholder="Search by location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <button
              type="submit"
              className="bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded-md font-medium transition-colors"
            >
              Search
            </button>
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  fetchActiveDrives();
                }}
                className="text-gray-500 hover:text-gray-700 px-2"
              >
                Clear
              </button>
            )}
          </form>
        </div>

        {loading && (
          <p className="text-gray-500 text-center py-8">Loading drives...</p>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4">
            {error}
          </div>
        )}

        <div className="space-y-4">
          {!loading && drives.length === 0 && !error && (
            <p className="text-gray-500 text-center py-8">No ongoing drives found</p>
          )}

          {drives.map((drive) => (
            <div
              key={drive._id}
              className="border border-gray-200 rounded-lg p-5 hover:border-gray-300 transition-colors bg-white"
            >
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-gray-900">{drive.title}</h3>
                {drive.createdBy && (
                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                    By: {drive.createdBy.fullname}
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-500 mb-1">{drive.location}</p>
              <p className="text-sm text-gray-600 mb-3">{drive.description}</p>
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-500">
                  <span>{drive.volunteers?.length || 0} / {drive.volunteersNeeded} volunteers</span>
                  <span className="mx-2">•</span>
                  <span>Expires: {new Date(drive.expirationDate).toLocaleDateString()}</span>
                </div>
                <button
                  onClick={() => handleJoinDrive(drive._id)}
                  disabled={isDriveFull(drive) || isUserJoined(drive)}
                  className="bg-teal-500 hover:bg-teal-600 text-white px-5 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isDriveFull(drive) ? 'Full' : isUserJoined(drive) ? 'Joined' : 'Join'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
