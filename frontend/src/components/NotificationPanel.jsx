import { useState } from 'react';

export default function NotificationPanel({ user }) {
  const [showNotifications, setShowNotifications] = useState(false);

  const notifications = [
    ...(user?.verificationStatus === 'pending' ? [{ id: 1, message: '⏳ Your verification is pending', type: 'warning' }] : []),
    ...(user?.verificationStatus === 'verified' ? [{ id: 2, message: '✅ You are verified', type: 'success' }] : []),
  ];

  return (
    <div className="relative">
      <button
        onClick={() => setShowNotifications(!showNotifications)}
        className="relative p-2 text-gray-600 hover:text-teal-600 transition-colors"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {notifications.length > 0 && (
          <span className="absolute top-1 right-1 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1 -translate-y-1 bg-red-600 rounded-full">
            {notifications.length}
          </span>
        )}
      </button>

      {showNotifications && notifications.length > 0 && (
        <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
          <div className="p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Notifications</h3>
            <div className="space-y-2">
              {notifications.map((notif) => (
                <div key={notif.id} className={`p-3 rounded-md text-sm ${notif.type === 'warning' ? 'bg-yellow-50 text-yellow-800' : 'bg-green-50 text-green-800'}`}>
                  {notif.message}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
