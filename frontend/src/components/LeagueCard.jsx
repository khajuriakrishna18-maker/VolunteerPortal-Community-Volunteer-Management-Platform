import React from 'react';

export default function LeagueCard({ completedDrives }) {
  // Determine league logic
  let league = 'Bronze';
  let color = 'bg-amber-100 text-amber-800 border-amber-200';
  let iconColor = 'text-amber-500';
  let progressColor = 'bg-amber-500';
  let nextThreshold = 4;
  let minThreshold = 0;

  if (completedDrives >= 20) {
    league = 'Platinum';
    color = 'bg-gradient-to-r from-purple-50 to-blue-50 text-purple-800 border-purple-200';
    iconColor = 'text-blue-500';
    progressColor = 'bg-gradient-to-r from-purple-500 to-blue-500';
    nextThreshold = null; // Max level
    minThreshold = 20;
  } else if (completedDrives >= 10) {
    league = 'Gold';
    color = 'bg-yellow-50 text-yellow-800 border-yellow-200';
    iconColor = 'text-yellow-500';
    progressColor = 'bg-yellow-500';
    nextThreshold = 20;
    minThreshold = 10;
  } else if (completedDrives >= 4) {
    league = 'Silver';
    color = 'bg-gray-50 text-gray-800 border-gray-200';
    iconColor = 'text-gray-400';
    progressColor = 'bg-gray-400';
    nextThreshold = 10;
    minThreshold = 4;
  }

  // Calculate progress
  let progressPercentage = 100;
  let drivesNeeded = 0;

  if (nextThreshold !== null) {
    const range = nextThreshold - minThreshold;
    const progress = completedDrives - minThreshold;
    progressPercentage = (progress / range) * 100;
    drivesNeeded = nextThreshold - completedDrives;
  }

  return (
    <div className={`rounded-xl border p-6 shadow-sm hover:shadow-md transition-shadow duration-300 ${color} flex flex-col justify-between h-full`}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider opacity-80 mb-1">Current League</h3>
          <p className="text-2xl font-bold flex items-center gap-2">
            {league} Volunteer
          </p>
        </div>
        <div className={`text-4xl ${iconColor}`}>
          🏆
        </div>
      </div>

      <div className="mt-auto">
        {nextThreshold !== null ? (
          <>
            <div className="flex justify-between text-sm mb-2 font-medium opacity-80">
              <span>{completedDrives} Drives</span>
              <span>{drivesNeeded} more to next league</span>
            </div>
            <div className="w-full bg-white/50 rounded-full h-2.5 overflow-hidden border border-white/20">
              <div 
                className={`h-2.5 rounded-full ${progressColor} transition-all duration-1000 ease-out`} 
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
          </>
        ) : (
          <>
            <div className="flex justify-between text-sm mb-2 font-medium opacity-80">
              <span>{completedDrives} Drives</span>
              <span>Maximum League Reached!</span>
            </div>
            <div className="w-full bg-white/50 rounded-full h-2.5 overflow-hidden border border-white/20">
              <div 
                className={`h-2.5 rounded-full ${progressColor}`} 
                style={{ width: '100%' }}
              ></div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
