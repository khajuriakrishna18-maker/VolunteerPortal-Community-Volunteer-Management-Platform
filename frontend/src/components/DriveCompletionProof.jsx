export default function DriveCompletionProof({ drive }) {
  if (drive.status !== 'completed') {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg border border-gray-200 p-5">
      <div className="flex items-start gap-3">
        {/* Status Badge */}
        <div className="flex-shrink-0">
          <div className="flex items-center justify-center h-10 w-10 rounded-full bg-gray-400">
            <svg
              className="h-6 w-6 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
        </div>

        {/* Completion Details */}
        <div className="flex-grow">
          <h3 className="text-lg font-semibold text-gray-900">
            ✓ Completed
          </h3>

          {drive.completedAt && (
            <p className="text-sm text-gray-600 mt-1">
              <strong>Completed on:</strong> {new Date(drive.completedAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          )}

          {drive.completionReport && (
            <div className="mt-3">
              <p className="text-sm font-medium text-gray-700">Completion Report:</p>
              <p className="text-sm text-gray-600 mt-1 p-3 bg-white rounded border border-gray-200">
                {drive.completionReport}
              </p>
            </div>
          )}

          {drive.completionProof && drive.completionProof.length > 0 && (
            <div className="mt-3">
              <p className="text-sm font-medium text-gray-700">Proof Images:</p>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {drive.completionProof.map((proof, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={proof}
                      alt={`Proof ${index + 1}`}
                      className="h-24 w-full object-cover rounded border border-gray-300 hover:opacity-80 transition-opacity"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Volunteers Summary */}
          <div className="mt-3 flex items-center gap-4 text-sm">
            <span className="text-gray-600">
              <strong>Volunteers:</strong> {drive.volunteers?.length || 0} participated
            </span>
            {drive.volunteers && drive.volunteers.length > 0 && (
              <span className="text-gray-600">
                <strong>Target:</strong> {drive.volunteersNeeded} needed
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
