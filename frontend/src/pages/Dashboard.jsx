import DashboardLayout from '../components/DashboardLayout';
import StatsCard from '../components/StatsCard';
import LeagueCard from '../components/LeagueCard';
import DriveCard from '../components/DriveCard';
import NotificationPanel from '../components/NotificationPanel';
import { useState, useEffect } from 'react';
import { driveAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // States
  const [drives, setDrives] = useState([]);
  const [myDrives, setMyDrives] = useState([]);
  const [stats, setStats] = useState({ joined: 0, completed: 0, pending: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAllData();
  }, [user]);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch all data in parallel
      const [activeDrivesRes, myDrivesRes] = await Promise.all([
        driveAPI.getActiveDrives().catch(() => ({ data: [] })),
        driveAPI.getMyDrives ? driveAPI.getMyDrives().catch(() => ({ data: [] })) : Promise.resolve({ data: [] }),
      ]);

      setDrives(activeDrivesRes.data || []);
      const myDrivesData = myDrivesRes.data || [];
      setMyDrives(myDrivesData);

      // Calculate stats
      calculateStats(activeDrivesRes.data || [], myDrivesData);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (activeDrives, myDrivesData) => {
    const joined = myDrivesData.length;
    const completed = activeDrives.filter(d => d.status === 'completed').length;
    const pending = activeDrives.filter(d => d.status === 'pending_verification').length;
    setStats({ joined, completed, pending });
  };

  const handleJoinDrive = async (driveId) => {
    try {
      await driveAPI.joinDrive(driveId);
      fetchAllData();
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
            ⏳ Pending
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

  const handleEditProfile = () => {
    navigate('/profile'); // Adjust route based on your app structure
  };

  const handleGetVerified = () => {
    navigate('/verify');
  };

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gradient-to-br from-teal-50 to-white py-8 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header Section with Profile Actions */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                Hello, {user?.fullname || 'Volunteer'} 👋
              </h1>
              <p className="text-lg text-gray-600">Let's make an impact today 🚀</p>
            </div>
            
            {/* Quick Actions */}
            <div className="flex items-center gap-3">
              <NotificationPanel user={user} />
              <button
                onClick={handleEditProfile}
                className="px-4 py-2 bg-white border-2 border-teal-500 text-teal-600 rounded-lg font-medium hover:bg-teal-50 transition-colors"
              >
                ⚙️ Edit Profile
              </button>
              {user?.verificationStatus !== 'verified' && (
                <button
                  onClick={handleGetVerified}
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
                >
                  ✓ Get Verified
                </button>
              )}
            </div>
          </div>

          {/* Stats Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <LeagueCard completedDrives={stats.completed} />
            <StatsCard
              icon="🤝"
              label="Drives Joined"
              value={stats.joined}
              color="teal"
            />
            <StatsCard
              icon="✅"
              label="Completed"
              value={stats.completed}
              color="emerald"
            />

            <StatsCard
              icon="🎯"
              label="Active Drives"
              value={drives.length}
              color="purple"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg mb-6">
              {error}
            </div>
          )}

          {/* My Drives Section */}
          {!loading && myDrives.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-6">
                <h2 className="text-2xl font-bold text-gray-900">My Drives</h2>
                <span className="inline-flex items-center justify-center px-3 py-1 bg-teal-100 text-teal-800 rounded-full text-sm font-semibold">
                  {myDrives.length}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myDrives.map((drive) => (
                  <DriveCard
                    key={drive._id}
                    drive={drive}
                    user={user}
                    onJoinDrive={handleJoinDrive}
                    isDriveFull={isDriveFull}
                    isUserJoined={isUserJoined}
                    getStatusBadge={getStatusBadge}
                  />
                ))}
              </div>
            </div>
          )}



          {/* Participation History Section */}
          {!loading && (
            <div className="mt-12 pt-8 border-t-2 border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Participation History</h2>
              <div className="bg-white rounded-lg border border-gray-200 p-8">
                <div className="text-center text-gray-500">
                  <p className="text-lg">📋 Your participation history will appear here</p>
                  <p className="text-sm mt-2">Complete drives to build your volunteer record</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
