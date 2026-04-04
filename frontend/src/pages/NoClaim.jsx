import { useNavigate } from 'react-router-dom';

const NoClaim = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-500 to-blue-500 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="text-center text-white mb-8">
          <h1 className="text-4xl font-bold mb-2">No Active Risk</h1>
          <p className="text-xl opacity-90">Weather conditions are currently normal</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8 text-center">
          <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Weather Conditions Normal</h2>
          
          <p className="text-lg text-gray-700 mb-6">
            Current weather conditions do not meet the criteria for claim eligibility.
          </p>
          
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-600 mb-2">Claim Triggers:</p>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>• Rainfall &gt; 5mm</li>
              <li>• Temperature &gt; 40°C</li>
            </ul>
          </div>

          <p className="text-gray-600 mb-8">
            We continuously monitor weather conditions. You'll be notified when conditions change.
          </p>

          <div className="space-y-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition duration-200 font-semibold"
            >
              Back to Dashboard
            </button>
            
            <button
              onClick={() => navigate('/claims')}
              className="w-full bg-gray-100 text-gray-700 py-3 px-6 rounded-lg hover:bg-gray-200 transition duration-200 font-semibold"
            >
              Check Manual Claims
            </button>
          </div>
        </div>

        <div className="text-center mt-6">
          <button
            onClick={() => {
              localStorage.clear();
              navigate('/');
            }}
            className="text-white hover:text-gray-200 transition-colors duration-200"
          >
            Start New Session
          </button>
        </div>
      </div>
    </div>
  );
};

export default NoClaim;