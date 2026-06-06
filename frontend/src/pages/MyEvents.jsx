import { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { driveAPI } from '../services/api';

export default function MyEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMyEvents();
  }, []);

  const fetchMyEvents = async () => {
    try {
      setLoading(true);
      const response = await driveAPI.getMyActiveDrives();
      setEvents(response.data || []);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to load your events');
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveDrive = async (driveId) => {
    if (!confirm('Are you sure you want to leave this drive?')) return;

    try {
      await driveAPI.leaveDrive(driveId);
      fetchMyEvents();
    } catch (err) {
      alert(err.message || 'Failed to leave drive');
    }
  };

  return (
    <DashboardLayout>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">My Events</h2>

        {loading && (
          <p className="text-gray-500 text-center py-8">Loading your events...</p>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4">
            {error}
          </div>
        )}

        <div className="space-y-4">
          {!loading && events.length === 0 && !error && (
            <p className="text-gray-500 text-center py-8">
              You haven't joined any events yet
            </p>
          )}

          {events.map((event) => (
            <div
              key={event._id}
              className="border border-gray-200 rounded-lg p-4 flex items-center justify-between hover:border-gray-300 transition-colors bg-white"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-gray-900">{event.title}</h3>
                  {event.createdBy && (
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      {event.createdBy.fullname}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-500">{event.location}</p>
                <p className="text-xs text-gray-400 mt-1">
                  Expires: {new Date(event.expirationDate).toLocaleDateString()}
                </p>
              </div>
              <div className="flex gap-3">
                <button className="px-4 py-2 text-sm font-medium text-teal-600 hover:text-teal-700 border border-teal-600 rounded-md hover:bg-teal-50 transition-colors">
                  Details
                </button>
                <button
                  onClick={() => handleLeaveDrive(event._id)}
                  className="px-4 py-2 text-sm font-medium text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 rounded-md transition-colors"
                >
                  Leave
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
