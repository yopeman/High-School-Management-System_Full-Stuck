'use client';

interface SimpleLoadingProps {
  message?: string;
}

export function SimpleLoading({ message = "Loading your dashboard..." }: SimpleLoadingProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900">
      <div className="text-center text-white">
        {/* School Building Icon */}
        <div className="mb-8">
          <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-10 h-10 text-white"
              fill="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09L12 3z"/>
              <path d="M7 15h10v2H7z"/>
              <path d="M7 11h10v2H7z"/>
              <path d="M7 7h10v2H7z"/>
            </svg>
          </div>
        </div>

        {/* Loading Spinner */}
        <div className="mb-6">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto"></div>
        </div>

        {/* Message */}
        <h2 className="text-2xl font-bold mb-2">{message}</h2>
        <p className="text-blue-200 text-lg">Please wait while we prepare your dashboard...</p>

        {/* Progress Bar */}
        <div className="w-64 bg-white/20 rounded-full h-2 mx-auto mt-6 overflow-hidden">
          <div className="bg-white h-2 rounded-full animate-pulse" style={{ width: '60%' }}></div>
        </div>

        {/* Loading Steps */}
        <div className="mt-8 space-y-2 text-sm text-blue-200">
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            <span>Authenticating user...</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
            <span>Loading dashboard data...</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
            <span>Preparing interface...</span>
          </div>
        </div>
      </div>
    </div>
  );
}


