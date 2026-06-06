export default function DriveCard({ drive, user, onJoinDrive, isDriveFull, isUserJoined, getStatusBadge }) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-5 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 text-lg mb-1">{drive.title}</h3>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            </svg>
            <span>{drive.location}</span>
          </div>
        </div>
        <div className="flex flex-col gap-2 items-end">
          {getStatusBadge(drive)}
        </div>
      </div>

      <p className="text-sm text-gray-600 mb-4 line-clamp-2">{drive.description}</p>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <svg className="w-4 h-4 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <span>{drive.volunteers?.length || 0}/{drive.volunteersNeeded}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <svg className="w-4 h-4 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>{new Date(drive.expirationDate).toLocaleDateString()}</span>
        </div>
      </div>

      {drive.createdBy && (
        <div className="text-xs text-gray-500 mb-4 pb-4 border-b border-gray-100">
          Organized by: <span className="font-medium">{drive.createdBy.fullname}</span>
        </div>
      )}

      <button
        onClick={() => onJoinDrive(drive._id)}
        disabled={isDriveFull(drive) || isUserJoined(drive) || drive.status !== 'active'}
        className={`w-full py-2 px-4 rounded-md text-sm font-medium transition-colors duration-200 ${
          drive.status !== 'active'
            ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
            : isDriveFull(drive)
            ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
            : isUserJoined(drive)
            ? 'bg-green-100 text-green-700 cursor-default'
            : 'bg-teal-500 hover:bg-teal-600 text-white'
        }`}
      >
        {drive.status !== 'active' ? '❌ Unavailable' : isDriveFull(drive) ? '🚫 Drive Full' : isUserJoined(drive) ? '✓ Joined' : 'Join Drive'}
      </button>
    </div>
  );
}
