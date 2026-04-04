import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { policyAPI, claimAPI, weatherAPI } from '../services/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [riskData, setRiskData] = useState(null);
  const [weather, setWeather] = useState(null);
  const [user, setUser] = useState(null);
  const [policy, setPolicy] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem('userData');
    const policyData = localStorage.getItem('policyData');
    
    if (!userData) {
      navigate('/');
      return;
    }
    
    if (!policyData) {
      navigate('/plans');
      return;
    }
    
    setUser(JSON.parse(userData));
    setPolicy(JSON.parse(policyData));
    loadRiskData();
    loadWeather();
  }, [navigate]);

  const loadRiskData = async () => {
    try {
      const response = await policyAPI.getRiskPremium();
      setRiskData(response.data);
    } catch (error) {
      console.error('Failed to load risk data:', error);
    }
  };

  const loadWeather = async () => {
    try {
      const response = await claimAPI.getWeather();
      setWeather(response.data);
    } catch (error) {
      console.error('Failed to load weather:', error);
    }
  };

  // NEW: Real-time weather risk check
  const checkWeatherRisk = async () => {
    if (!user?.city) {
      alert('City information not available');
      return;
    }

    setWeatherLoading(true);
    try {
      const response = await weatherAPI.getWeatherRisk(user.city);
      const weatherData = response.data;
      
      if (weatherData.trigger) {
        // Weather conditions trigger claim eligibility
        navigate('/claims');
      } else {
        // No risk detected
        navigate('/no-claim');
      }
    } catch (error) {
      console.error('Failed to check weather risk:', error);
      alert('Failed to check weather conditions. Please try again.');
    } finally {
      setWeatherLoading(false);
    }
  };

  const getRiskBadgeClass = (level) => {
    switch (level) {
      case 'High': return 'bg-red-100 text-red-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (!user || !policy) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto p-6">
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">GigShield AI Dashboard</h1>
              <p className="text-gray-600 mt-1">Welcome back, {user.name}!</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Platform</p>
              <p className="font-semibold text-lg text-blue-600">{user.platform}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-900">Profile Details</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-500">Name:</span>
                <span className="font-medium">{user.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">City:</span>
                <span className="font-medium">{user.city}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Platform:</span>
                <span className="font-medium">{user.platform}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Working Hours:</span>
                <span className="font-medium">{user.working_hours}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-900">Current Risk Assessment</h2>
            {riskData && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Risk Level:</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getRiskBadgeClass(riskData.risk_level)}`}>
                    {riskData.risk_level}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">AI-Adjusted Premium:</span>
                  <span className="font-bold text-lg text-blue-600">Rs.{riskData.premium}/week</span>
                </div>
                <div className="bg-gray-50 rounded-lg p-3 mt-4">
                  <p className="text-xs text-gray-600">
                    Premium dynamically calculated based on real-time weather conditions
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-900">Weather Conditions</h2>
            {weather && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                    <span className="text-gray-500">Rainfall:</span>
                  </div>
                  <span className="font-medium">{weather.rain.toFixed(1)}mm</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                    <span className="text-gray-500">Temperature:</span>
                  </div>
                  <span className="font-medium">{weather.temp.toFixed(1)}°C</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-gray-500 rounded-full mr-2"></div>
                    <span className="text-gray-500">Air Quality:</span>
                  </div>
                  <span className="font-medium">{weather.aqi.toFixed(0)} AQI</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-2xl font-semibold mb-4 text-gray-900">Your Active Policy</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <p className="text-gray-500 text-sm">Plan Type</p>
              <p className="text-xl font-bold text-blue-600">{policy.plan_type}</p>
            </div>
            <div className="text-center">
              <p className="text-gray-500 text-sm">Weekly Premium</p>
              <p className="text-xl font-bold text-green-600">Rs.{policy.final_premium}</p>
            </div>
            <div className="text-center">
              <p className="text-gray-500 text-sm">Coverage Amount</p>
              <p className="text-xl font-bold text-purple-600">Rs.{policy.coverage_amount}</p>
            </div>
            <div className="text-center">
              <p className="text-gray-500 text-sm">Status</p>
              <p className="text-xl font-bold text-green-600">Active</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
          <h2 className="text-2xl font-semibold mb-4 text-gray-900">Claim Options</h2>
          <p className="text-gray-600 mb-6">
            Choose how you want to check for claim eligibility
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* NEW: Real-time Weather Risk Button */}
            <button
              onClick={checkWeatherRisk}
              disabled={weatherLoading}
              className="bg-gradient-to-r from-orange-500 to-red-600 text-white py-4 px-8 rounded-xl hover:from-orange-600 hover:to-red-700 transition duration-200 font-semibold text-lg shadow-lg transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {weatherLoading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Checking Weather...
                </div>
              ) : (
                'Check Weather Risk'
              )}
            </button>
            
            {/* Existing Claims Button */}
            <button
              onClick={() => navigate('/claims')}
              className="bg-gradient-to-r from-green-500 to-blue-600 text-white py-4 px-8 rounded-xl hover:from-green-600 hover:to-blue-700 transition duration-200 font-semibold text-lg shadow-lg transform hover:scale-105"
            >
              Manual Claim Check
            </button>
          </div>
          
          <p className="text-sm text-gray-500 mt-4">
            Real-time weather monitoring - Automated processing - Instant verification
          </p>
        </div>

        <div className="flex justify-between mt-6">
          <button
            onClick={() => navigate('/plans')}
            className="text-blue-600 hover:text-blue-800 transition-colors duration-200"
          >
            Change Plan
          </button>
          
          <button
            onClick={() => {
              localStorage.clear();
              navigate('/');
            }}
            className="text-gray-500 hover:text-gray-700 transition-colors duration-200"
          >
            Start New Session
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;