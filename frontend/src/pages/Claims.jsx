import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from '../components/Sidebar';
import { weatherAPI, claimAPI } from '../services/api';

const ClaimCard = ({ claim, index }) => {
  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved': return '✅';
      case 'pending': return '⏳';
      case 'rejected': return '❌';
      default: return '📋';
    }
  };

  const getStatusStyles = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved': return 'text-green-700 bg-green-50 border-green-200';
      case 'pending': return 'text-yellow-700 bg-yellow-50 border-yellow-200';
      case 'rejected': return 'text-red-700 bg-red-50 border-red-200';
      default: return 'text-blue-700 bg-blue-50 border-blue-200';
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Today';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-gray-200 hover:border-gray-300 transition-all duration-300 hover:shadow-lg">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl" style={{ backgroundColor: '#9CD5FF' }}>
            {getStatusIcon(claim.status)}
          </div>
          <div>
            <h3 className="font-bold" style={{ color: '#355872' }}>Claim #{claim.id || index + 1}</h3>
            <p className="text-gray-600 text-sm">{claim.disruption_type || 'Weather Claim'}</p>
          </div>
        </div>
        <div className="text-right">
          <div className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusStyles(claim.status)}`}>
            {(claim.status || 'approved').toUpperCase()}
          </div>
          <p className="font-bold text-lg mt-1" style={{ color: '#355872' }}>₹{claim.payout_amount || '5,000'}</p>
        </div>
      </div>
      
      <div className="space-y-2 mb-4">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Filed:</span>
          <span style={{ color: '#355872' }}>{formatDate(claim.created_at)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Type:</span>
          <span style={{ color: '#355872' }}>Auto-triggered</span>
        </div>
        {claim.weather_temp && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Weather:</span>
            <span style={{ color: '#355872' }}>{claim.weather_temp}°C, {claim.weather_rain}mm</span>
          </div>
        )}
      </div>
      
      <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
        <p className="text-gray-700 text-xs">
          {claim.disruption_type === 'Heavy Rain' && 'Rainfall exceeded 10mm threshold, affecting delivery operations.'}
          {claim.disruption_type === 'Heatwave' && 'Temperature exceeded 42°C threshold, creating unsafe working conditions.'}
          {claim.disruption_type === 'Air Pollution' && 'AQI exceeded 300, posing health risks during outdoor work.'}
          {claim.disruption_type === 'Moderate Rain' && 'Rainfall exceeded 5mm threshold, reducing operational efficiency.'}
          {!claim.disruption_type && 'Weather-based parametric insurance claim processed automatically.'}
        </p>
      </div>
    </div>
  );
};

const Claims = () => {
  const [user, setUser] = useState(null);
  const [weather, setWeather] = useState(null);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [triggerResult, setTriggerResult] = useState(null);

  const loadClaims = useCallback(async (userId) => {
    try {
      const response = await claimAPI.getUserClaims(userId);
      setClaims(response.data || []);
    } catch (error) {
      console.error('Error loading claims:', error);
      setClaims([]);
    }
  }, []);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    setUser(userData);
    if (userData.id) {
      loadClaims(userData.id);
    }
    setLoading(false);
  }, [loadClaims]);

  const checkWeatherAndTrigger = async () => {
    if (!user?.city) return;
    
    setChecking(true);
    setTriggerResult(null);
    
    try {
      // Get current weather
      const weatherRes = await weatherAPI.getWeather(user.city);
      const weatherData = weatherRes.data;
      setWeather(weatherData);

      // Check if conditions meet claim criteria
      const isEligible = weatherData.trigger;
      
      if (isEligible) {
        // Auto-create claim
        const claimRes = await claimAPI.processAutoClaim({ user_id: user.id });
        
        setTriggerResult({
          eligible: true,
          status: claimRes.data.status,
          reason: claimRes.data.reason,
          payout: claimRes.data.payout,
          weather: weatherData
        });

        // Reload claims to show the new one
        await loadClaims(user.id);
      } else {
        setTriggerResult({
          eligible: false,
          reason: 'Weather conditions are within normal parameters',
          weather: weatherData
        });
      }
    } catch (error) {
      console.error('Error checking weather:', error);
      setTriggerResult({
        eligible: false,
        reason: 'Error checking weather conditions',
        error: error.message
      });
    } finally {
      setChecking(false);
    }
  };

  const getClaimStats = () => {
    const approved = claims.filter(c => c.status === 'approved').length;
    const pending = claims.filter(c => c.status === 'pending' || !c.status).length;
    const totalPayout = claims.reduce((sum, c) => sum + (c.payout_amount || 0), 0);
    return { approved, pending, totalPayout };
  };

  const stats = getClaimStats();

  if (loading) return (
    <div className="flex">
      <Sidebar />
      <div className="ml-64 flex-1 min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F7F8F0' }}>
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-t-4 rounded-full animate-spin mx-auto mb-4" style={{ borderColor: '#9CD5FF', borderTopColor: '#7AAACE' }}></div>
          <p className="text-gray-600">Loading claims data...</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex">
      <Sidebar />
      <div className="ml-64 flex-1 min-h-screen" style={{ backgroundColor: '#F7F8F0' }}>
        <div className="p-8 max-w-7xl mx-auto">

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-1 flex items-center" style={{ color: '#355872' }}>
              <span className="mr-3">📋</span>
              Claims Management
            </h1>
            <p className="text-gray-600">
              Auto-trigger claims based on real-time weather conditions in <span className="font-semibold" style={{ color: '#7AAACE' }}>{user?.city}</span>
            </p>
          </div>

          {/* Auto Trigger Section */}
          <div className="bg-white rounded-2xl p-6 border border-gray-200 mb-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-xl font-bold flex items-center" style={{ color: '#355872' }}>
                  <span className="mr-2">🤖</span> Auto Claim Trigger
                </h2>
                <p className="text-gray-600 text-sm">Check current weather and automatically process eligible claims</p>
              </div>
              <div className="flex items-center space-x-2 bg-blue-50 border border-blue-200 rounded-xl px-4 py-2">
                <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: '#7AAACE' }}></div>
                <span className="text-sm font-medium" style={{ color: '#7AAACE' }}>AI Powered</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Trigger Info */}
              <div className="space-y-4">
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                  <h3 className="font-semibold mb-3" style={{ color: '#355872' }}>Automatic Trigger Conditions</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center space-x-2">
                      <span className="text-red-500">🌡️</span>
                      <span className="text-gray-700">Temperature &gt; 40°C</span>
                      <span className="text-green-600 text-xs">(Heat stress)</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-blue-500">🌧️</span>
                      <span className="text-gray-700">Rainfall &gt; 10mm</span>
                      <span className="text-green-600 text-xs">(Heavy rain)</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-purple-500">🏭</span>
                      <span className="text-gray-700">AQI &gt; 300</span>
                      <span className="text-green-600 text-xs">(Air pollution)</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={checkWeatherAndTrigger}
                  disabled={checking}
                  className="w-full text-white py-4 px-6 rounded-xl font-semibold transition-all duration-200 disabled:opacity-50 shadow-lg"
                  style={{ backgroundColor: '#7AAACE' }}
                  onMouseEnter={(e) => !checking && (e.target.style.backgroundColor = '#6299BD')}
                  onMouseLeave={(e) => !checking && (e.target.style.backgroundColor = '#7AAACE')}
                >
                  {checking ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                      Checking Weather...
                    </span>
                  ) : (
                    '🌤️ Check Weather & Auto-Trigger Claim'
                  )}
                </button>
              </div>

              {/* Result Display */}
              <div className="space-y-4">
                {triggerResult ? (
                  <div className={`p-5 rounded-xl border ${
                    triggerResult.eligible 
                      ? 'bg-green-50 border-green-200' 
                      : 'bg-blue-50 border-blue-200'
                  }`}>
                    <div className="flex items-center mb-3">
                      <span className="text-3xl mr-3">
                        {triggerResult.eligible ? '✅' : 'ℹ️'}
                      </span>
                      <div>
                        <h3 className={`font-bold ${triggerResult.eligible ? 'text-green-700' : 'text-blue-700'}`}>
                          {triggerResult.eligible ? 'Claim Approved!' : 'No Claim Needed'}
                        </h3>
                        <p className="text-gray-600 text-sm">{triggerResult.reason}</p>
                      </div>
                    </div>
                    
                    {triggerResult.eligible && triggerResult.payout && (
                      <div className="bg-white rounded-lg p-3 mb-3 border border-green-200">
                        <p className="text-green-700 font-bold text-lg">Payout: ₹{triggerResult.payout}</p>
                        <p className="text-green-600 text-sm">Claim processed automatically</p>
                      </div>
                    )}

                    {triggerResult.weather && (
                      <div className="text-xs text-gray-600 space-y-1">
                        <p>Current conditions: {triggerResult.weather.temperature}°C, {triggerResult.weather.rainfall}mm rainfall</p>
                        <p>AQI: {triggerResult.weather.aqi} • {triggerResult.weather.description}</p>
                        <p>Checked at: {new Date().toLocaleTimeString()}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-5 bg-gray-50 border border-gray-200 rounded-xl text-center">
                    <div className="text-4xl mb-2">🌤️</div>
                    <p className="text-gray-600 text-sm">Click the button above to check current weather conditions and trigger claims automatically</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Claims Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-2xl p-5 border border-gray-200 text-center">
              <div className="text-3xl mb-2">📊</div>
              <p className="text-gray-600 text-sm mb-1">Total Claims</p>
              <p className="text-2xl font-bold" style={{ color: '#355872' }}>{claims.length}</p>
            </div>
            <div className="bg-green-50 rounded-2xl p-5 border border-green-200 text-center">
              <div className="text-3xl mb-2">✅</div>
              <p className="text-green-600 text-sm mb-1">Approved</p>
              <p className="text-green-700 text-2xl font-bold">{stats.approved}</p>
            </div>
            <div className="bg-yellow-50 rounded-2xl p-5 border border-yellow-200 text-center">
              <div className="text-3xl mb-2">⏳</div>
              <p className="text-yellow-600 text-sm mb-1">Pending</p>
              <p className="text-yellow-700 text-2xl font-bold">{stats.pending}</p>
            </div>
            <div className="bg-blue-50 rounded-2xl p-5 border border-blue-200 text-center">
              <div className="text-3xl mb-2">💰</div>
              <p className="text-blue-600 text-sm mb-1">Total Payout</p>
              <p className="text-blue-700 text-2xl font-bold">₹{stats.totalPayout.toLocaleString()}</p>
            </div>
          </div>

          {/* Claims History */}
          <div className="bg-white rounded-2xl p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center" style={{ color: '#355872' }}>
                <span className="mr-2">📋</span> Claims History
              </h2>
              <div className="text-gray-600 text-sm">
                {claims.length} claim{claims.length !== 1 ? 's' : ''} found
              </div>
            </div>

            {claims.length > 0 ? (
              <div className="space-y-4">
                {claims.map((claim, index) => (
                  <ClaimCard key={claim.id || index} claim={claim} index={index} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📋</div>
                <h3 className="text-xl font-bold mb-2" style={{ color: '#355872' }}>No Claims Yet</h3>
                <p className="text-gray-600 mb-6">
                  Use the auto-trigger feature above to check for eligible claims based on current weather conditions.
                </p>
                <button
                  onClick={checkWeatherAndTrigger}
                  className="text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200"
                  style={{ backgroundColor: '#7AAACE' }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#6299BD'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = '#7AAACE'}
                >
                  Check Weather Now
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Claims;