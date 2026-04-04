import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { policyAPI, weatherAPI } from '../services/api';

const StatCard = ({ icon, title, value, sub, badge }) => (
  <div className="bg-white rounded-2xl p-6 border border-gray-200 hover:border-gray-300 transition-all duration-300 hover:shadow-lg group">
    <div className="flex items-start justify-between mb-4">
      <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-lg" style={{ backgroundColor: '#9CD5FF' }}>
        {icon}
      </div>
      {badge && (
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${badge.style}`}>{badge.text}</span>
      )}
    </div>
    <p className="text-gray-600 text-sm font-medium mb-1">{title}</p>
    <p className="text-2xl font-bold" style={{ color: '#355872' }}>{value}</p>
    {sub && <p className="text-gray-500 text-xs mt-1">{sub}</p>}
  </div>
);

const WeatherMetric = ({ icon, label, value, unit }) => (
  <div className="text-center p-4 bg-gray-50 rounded-xl border border-gray-200">
    <div className="text-2xl mb-1">{icon}</div>
    <p className="text-gray-600 text-xs mb-1">{label}</p>
    <p className="font-bold text-lg" style={{ color: '#355872' }}>{value}<span className="text-gray-500 text-sm ml-1">{unit}</span></p>
  </div>
);

const Home = () => {
  const [user, setUser] = useState(null);
  const [policy, setPolicy] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const navigate = useNavigate();

  const loadData = useCallback(async (userData) => {
    try {
      const userId = userData.id || userData.email; // Use email as fallback
      const [policyRes, weatherRes] = await Promise.allSettled([
        policyAPI.getUserPolicy(userId),
        weatherAPI.getWeather(userData.city || 'Mumbai')
      ]);
      if (policyRes.status === 'fulfilled' && policyRes.value.data) setPolicy(policyRes.value.data);
      if (weatherRes.status === 'fulfilled') {
        setWeather(weatherRes.value.data);
        setLastUpdated(new Date());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    if (!userData || !userData.email) { 
      navigate('/login'); 
      return; 
    }
    setUser(userData);
    loadData(userData);
  }, [loadData, navigate]);

  useEffect(() => {
    if (!user) return;
    const interval = setInterval(() => loadData(user), 60000);
    return () => clearInterval(interval);
  }, [user, loadData]);

  const getRiskLevel = () => weather?.risk_level || 'Low';
  const getRiskBadge = (level) => {
    if (level === 'High') return { text: 'HIGH RISK', style: 'bg-red-100 text-red-700 border border-red-200' };
    if (level === 'Medium') return { text: 'MEDIUM RISK', style: 'bg-yellow-100 text-yellow-700 border border-yellow-200' };
    return { text: 'LOW RISK', style: 'bg-green-100 text-green-700 border border-green-200' };
  };

  const getAdjustedPremium = () => {
    if (!policy) return 0;
    const multipliers = { High: 1.5, Medium: 1.2, Low: 1.0 };
    return (policy.final_premium * (multipliers[getRiskLevel()] || 1.0)).toFixed(2);
  };

  const getWeatherIcon = () => {
    if (!weather) return '🌤️';
    if (weather.rainfall > 10) return '⛈️';
    if (weather.rainfall > 5) return '🌧️';
    if (weather.temperature > 40) return '🌡️';
    if (weather.temperature > 35) return '☀️';
    return '🌤️';
  };

  if (loading) return (
    <div className="flex">
      <Sidebar />
      <div className="ml-64 flex-1 min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F7F8F0' }}>
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-t-4 rounded-full animate-spin mx-auto mb-4" style={{ borderColor: '#9CD5FF', borderTopColor: '#7AAACE' }}></div>
          <p className="text-gray-600">Loading your dashboard...</p>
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
          <div className="flex items-start justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-1" style={{ color: '#355872' }}>
                Welcome back, <span style={{ color: '#7AAACE' }}>{user?.name?.split(' ')[0]}</span> 👋
              </h1>
              <p className="text-gray-600 text-sm">
                {user?.platform && `${user.platform} • `}{user?.city} • Real-time monitoring active
              </p>
            </div>
            <div className="text-right">
              <div className="flex items-center space-x-2 bg-green-50 border border-green-200 rounded-xl px-4 py-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-green-700 text-sm font-medium">Live</span>
              </div>
              {lastUpdated && (
                <p className="text-gray-500 text-xs mt-1">Updated {lastUpdated.toLocaleTimeString()}</p>
              )}
            </div>
          </div>

          {/* Risk Alert Banner */}
          {weather?.trigger && (
            <div className="mb-6 p-4 rounded-2xl border bg-red-50 border-red-200 flex items-center space-x-4">
              <span className="text-3xl">⚠️</span>
              <div className="flex-1">
                <p className="font-bold text-red-700">Weather Alert — Claim May Be Eligible</p>
                <p className="text-red-600 text-sm">{weather.trigger_reasons?.join(' • ')}</p>
              </div>
              <button onClick={() => navigate('/claims')}
                className="bg-white hover:bg-gray-50 text-red-700 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 border border-red-200">
                Check Claims →
              </button>
            </div>
          )}

          {/* Main Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
            <StatCard
              icon="🛡️"
              title="Active Policy"
              value={policy ? policy.plan_type : 'No Policy'}
              sub={policy ? `Coverage: ₹${policy.coverage_amount}` : 'Select a plan to get started'}
              badge={policy ? { text: '● Active', style: 'bg-green-100 text-green-700 border border-green-200' } : null}
            />
            <StatCard
              icon="⚡"
              title="Risk Level"
              value={getRiskLevel()}
              sub={weather ? `${weather.description} • ${weather.temperature}°C` : 'Loading...'}
              badge={getRiskBadge(getRiskLevel())}
            />
            <StatCard
              icon="🤖"
              title="AI-Adjusted Premium"
              value={`₹${getAdjustedPremium()}`}
              sub={policy ? `Base: ₹${policy.final_premium} • AI multiplier applied` : 'No active policy'}
              badge={{ text: 'AI Powered', style: 'bg-blue-100 text-blue-700 border border-blue-200' }}
            />
          </div>

          {/* Weather + Policy Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
            {/* Live Weather */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center space-x-3">
                  <span className="text-3xl">{getWeatherIcon()}</span>
                  <div>
                    <h3 className="font-bold" style={{ color: '#355872' }}>Live Weather</h3>
                    <p className="text-gray-600 text-xs">{user?.city} • {weather?.description}</p>
                  </div>
                </div>
                <button onClick={() => navigate('/weather')}
                  className="text-xs border border-gray-300 hover:border-gray-400 px-3 py-1.5 rounded-lg transition-all duration-200"
                  style={{ color: '#7AAACE' }}>
                  Full View →
                </button>
              </div>
              {weather ? (
                <div className="grid grid-cols-2 gap-3">
                  <WeatherMetric icon="🌡️" label="Temperature" value={weather.temperature} unit="°C" />
                  <WeatherMetric icon="🌧️" label="Rainfall" value={weather.rainfall} unit="mm" />
                  <WeatherMetric icon="💧" label="Humidity" value={weather.humidity} unit="%" />
                  <WeatherMetric icon="💨" label="Wind Speed" value={weather.wind_speed} unit="km/h" />
                </div>
              ) : (
                <div className="text-center text-gray-500 py-8">Loading weather data...</div>
              )}
            </div>

            {/* Policy Details */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold flex items-center" style={{ color: '#355872' }}>
                  <span className="mr-2">📄</span> Policy Details
                </h3>
                {!policy && (
                  <button onClick={() => navigate('/plans')}
                    className="text-xs text-white px-3 py-1.5 rounded-lg transition-all duration-200"
                    style={{ backgroundColor: '#7AAACE' }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = '#6299BD'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = '#7AAACE'}>
                    Get Policy
                  </button>
                )}
              </div>
              {policy ? (
                <div className="space-y-3">
                  {[
                    { label: 'Plan Type', value: policy.plan_type, color: '#7AAACE' },
                    { label: 'Coverage Amount', value: `₹${policy.coverage_amount}`, color: '#10B981' },
                    { label: 'Base Premium', value: `₹${policy.base_premium}/week`, color: '#355872' },
                    { label: 'AI Premium', value: `₹${getAdjustedPremium()}/week`, color: '#7AAACE' },
                    { label: 'Status', value: '● Active', color: '#10B981' },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="flex justify-between items-center py-2 border-b border-gray-100">
                      <span className="text-gray-600 text-sm">{label}</span>
                      <span className="font-semibold text-sm" style={{ color }}>{value}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-5xl mb-3">🛡️</div>
                  <p className="text-gray-600 text-sm mb-4">No active policy found</p>
                  <button onClick={() => navigate('/plans')}
                    className="text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200"
                    style={{ backgroundColor: '#7AAACE' }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = '#6299BD'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = '#7AAACE'}>
                    Choose a Plan
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-2xl p-6 border border-gray-200">
            <h3 className="font-bold mb-4" style={{ color: '#355872' }}>Quick Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                { icon: '🌦️', label: 'Check Live Weather', desc: 'Real-time conditions', path: '/weather' },
                { icon: '📋', label: 'File a Claim', desc: 'Auto weather trigger', path: '/claims' },
                { icon: '👤', label: 'Edit Profile', desc: 'Update your details', path: '/profile' },
              ].map(({ icon, label, desc, path }) => (
                <button key={path} onClick={() => navigate(path)}
                  className="flex items-center space-x-4 p-4 bg-gray-50 hover:bg-gray-100 border border-gray-200 hover:border-gray-300 rounded-xl transition-all duration-200 hover:scale-[1.02] text-left">
                  <span className="text-2xl">{icon}</span>
                  <div>
                    <p className="font-semibold text-sm" style={{ color: '#355872' }}>{label}</p>
                    <p className="text-gray-600 text-xs">{desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;