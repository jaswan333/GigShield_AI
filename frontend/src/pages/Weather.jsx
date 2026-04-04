import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from '../components/Sidebar';
import { weatherAPI } from '../services/api';

const MetricCard = ({ icon, label, value, unit, threshold, status, description }) => {
  const getStatusStyles = () => {
    if (status === 'danger') return 'border-red-300 bg-red-50 text-red-700';
    if (status === 'warning') return 'border-yellow-300 bg-yellow-50 text-yellow-700';
    return 'border-green-300 bg-green-50 text-green-700';
  };

  const getStatusBadge = () => {
    if (status === 'danger') return 'bg-red-100 text-red-700 border-red-200';
    if (status === 'warning') return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    return 'bg-green-100 text-green-700 border-green-200';
  };

  return (
    <div className={`p-5 rounded-2xl border transition-all duration-300 hover:scale-[1.02] ${getStatusStyles()}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-3xl">{icon}</span>
        <div className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusBadge()}`}>
          {status === 'danger' ? 'HIGH RISK' : status === 'warning' ? 'MEDIUM' : 'SAFE'}
        </div>
      </div>
      <p className="text-2xl font-bold mb-1" style={{ color: '#355872' }}>
        {value}<span className="text-lg text-gray-600 ml-1">{unit}</span>
      </p>
      <p className="text-gray-600 text-sm font-medium mb-2">{label}</p>
      {threshold && (
        <p className="text-xs text-gray-500">Threshold: {threshold}</p>
      )}
      {description && (
        <p className="text-xs text-gray-500 mt-1">{description}</p>
      )}
    </div>
  );
};

const Weather = () => {
  const [user, setUser] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchWeather = useCallback(async (city, isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const response = await weatherAPI.getWeather(city);
      setWeather(response.data);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Weather fetch error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    setUser(userData);
    if (userData.city) {
      fetchWeather(userData.city);
    }
  }, [fetchWeather]);

  useEffect(() => {
    if (!autoRefresh || !user?.city) return;
    const interval = setInterval(() => fetchWeather(user.city), 30000);
    return () => clearInterval(interval);
  }, [autoRefresh, user, fetchWeather]);

  const getWeatherIcon = () => {
    if (!weather) return '🌤️';
    if (weather.rainfall > 10) return '⛈️';
    if (weather.rainfall > 5) return '🌧️';
    if (weather.temperature > 42) return '🌡️';
    if (weather.temperature > 38) return '☀️';
    if (weather.temperature < 15) return '❄️';
    return '🌤️';
  };

  const getMetricStatus = (value, thresholds) => {
    if (value >= thresholds.danger) return 'danger';
    if (value >= thresholds.warning) return 'warning';
    return 'safe';
  };

  const getAQILevel = (aqi) => {
    if (aqi > 300) return { level: 'Hazardous', color: 'text-purple-600', desc: 'Health warnings of emergency conditions' };
    if (aqi > 200) return { level: 'Very Unhealthy', color: 'text-red-600', desc: 'Health alert: everyone may experience serious effects' };
    if (aqi > 150) return { level: 'Unhealthy', color: 'text-orange-600', desc: 'Everyone may begin to experience health effects' };
    if (aqi > 100) return { level: 'Moderate', color: 'text-yellow-600', desc: 'Air quality is acceptable for most people' };
    return { level: 'Good', color: 'text-green-600', desc: 'Air quality is considered satisfactory' };
  };

  if (loading) return (
    <div className="flex">
      <Sidebar />
      <div className="ml-64 flex-1 min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F7F8F0' }}>
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-t-4 rounded-full animate-spin mx-auto mb-4" style={{ borderColor: '#9CD5FF', borderTopColor: '#7AAACE' }}></div>
          <p className="text-gray-600">Loading weather data...</p>
        </div>
      </div>
    </div>
  );

  const aqiInfo = weather ? getAQILevel(weather.aqi) : null;

  return (
    <div className="flex">
      <Sidebar />
      <div className="ml-64 flex-1 min-h-screen" style={{ backgroundColor: '#F7F8F0' }}>
        <div className="p-8 max-w-7xl mx-auto">

          {/* Header */}
          <div className="flex items-start justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-1 flex items-center" style={{ color: '#355872' }}>
                <span className="mr-3 text-4xl">{getWeatherIcon()}</span>
                Real-Time Weather
              </h1>
              <p className="text-gray-600">
                Live monitoring for <span className="font-semibold" style={{ color: '#7AAACE' }}>{user?.city}</span> • 
                Insurance risk assessment active
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 border ${
                  autoRefresh 
                    ? 'bg-green-50 border-green-200 text-green-700 hover:bg-green-100' 
                    : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${autoRefresh ? 'bg-green-400 animate-pulse' : 'bg-gray-400'}`}></div>
                <span>{autoRefresh ? 'Auto Refresh ON' : 'Auto Refresh OFF'}</span>
              </button>
              <button
                onClick={() => fetchWeather(user?.city, true)}
                disabled={refreshing}
                className="flex items-center space-x-2 px-4 py-2.5 bg-white border border-gray-300 hover:border-gray-400 rounded-xl text-sm font-medium transition-all duration-200 disabled:opacity-50"
                style={{ color: '#7AAACE' }}
              >
                <span className={refreshing ? 'animate-spin' : ''}>🔄</span>
                <span>{refreshing ? 'Updating...' : 'Refresh Now'}</span>
              </button>
            </div>
          </div>

          {weather && (
            <>
              {/* Risk Alert */}
              {weather.trigger && (
                <div className="mb-6 p-5 bg-red-50 border border-red-200 rounded-2xl">
                  <div className="flex items-center space-x-4">
                    <span className="text-4xl">⚠️</span>
                    <div className="flex-1">
                      <h3 className="text-red-700 font-bold text-lg">High Risk Weather Alert!</h3>
                      <p className="text-red-600 text-sm mb-2">Current conditions may trigger insurance claims</p>
                      <div className="flex flex-wrap gap-2">
                        {weather.trigger_reasons?.map((reason, i) => (
                          <span key={i} className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs border border-red-200">
                            {reason}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-red-700 font-bold">CLAIM ELIGIBLE</p>
                      <p className="text-red-600 text-xs">Check claims page</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Main Weather Display */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                {/* Current Weather */}
                <div className="lg:col-span-1 bg-white rounded-2xl p-8 border border-gray-200 text-center">
                  <div className="text-8xl mb-4">{getWeatherIcon()}</div>
                  <h2 className="text-2xl font-bold mb-2" style={{ color: '#355872' }}>{user?.city}</h2>
                  <p className="text-6xl font-bold mb-2" style={{ color: '#355872' }}>{weather.temperature}°C</p>
                  <p className="text-gray-600 text-lg mb-4">{weather.description}</p>
                  <div className="bg-gray-50 rounded-xl p-3 border border-gray-200">
                    <p className="text-gray-600 text-sm">Feels like</p>
                    <p className="font-bold text-xl" style={{ color: '#355872' }}>{weather.feels_like}°C</p>
                  </div>
                  {lastUpdated && (
                    <p className="text-gray-500 text-xs mt-4">
                      Last updated: {lastUpdated.toLocaleTimeString()}
                    </p>
                  )}
                </div>

                {/* Risk Assessment */}
                <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-200">
                  <h3 className="font-bold text-xl mb-5 flex items-center" style={{ color: '#355872' }}>
                    <span className="mr-2">🎯</span> Insurance Risk Assessment
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <MetricCard
                      icon="🌡️"
                      label="Temperature"
                      value={weather.temperature}
                      unit="°C"
                      threshold="&gt; 40°C triggers claim"
                      status={getMetricStatus(weather.temperature, { danger: 40, warning: 35 })}
                      description={weather.temperature > 40 ? "Extreme heat - claim eligible" : "Within safe range"}
                    />
                    <MetricCard
                      icon="🌧️"
                      label="Rainfall"
                      value={weather.rainfall}
                      unit="mm"
                      threshold="&gt; 5mm triggers claim"
                      status={getMetricStatus(weather.rainfall, { danger: 10, warning: 5 })}
                      description={weather.rainfall > 5 ? "Heavy rain - claim eligible" : "Normal precipitation"}
                    />
                  </div>
                </div>
              </div>

              {/* Detailed Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white rounded-2xl p-5 border border-gray-200 text-center">
                  <div className="text-3xl mb-2">💧</div>
                  <p className="text-gray-600 text-sm mb-1">Humidity</p>
                  <p className="text-2xl font-bold" style={{ color: '#355872' }}>{weather.humidity}%</p>
                  <p className="text-gray-500 text-xs mt-1">
                    {weather.humidity > 80 ? 'Very Humid' : weather.humidity > 60 ? 'Moderate' : 'Comfortable'}
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-gray-200 text-center">
                  <div className="text-3xl mb-2">💨</div>
                  <p className="text-gray-600 text-sm mb-1">Wind Speed</p>
                  <p className="text-2xl font-bold" style={{ color: '#355872' }}>{weather.wind_speed} <span className="text-lg text-gray-600">km/h</span></p>
                  <p className="text-gray-500 text-xs mt-1">
                    {weather.wind_speed > 30 ? 'Strong' : weather.wind_speed > 15 ? 'Moderate' : 'Light'}
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-gray-200 text-center">
                  <div className="text-3xl mb-2">👁️</div>
                  <p className="text-gray-600 text-sm mb-1">Visibility</p>
                  <p className="text-2xl font-bold" style={{ color: '#355872' }}>{weather.visibility} <span className="text-lg text-gray-600">km</span></p>
                  <p className="text-gray-500 text-xs mt-1">
                    {weather.visibility > 10 ? 'Excellent' : weather.visibility > 5 ? 'Good' : 'Poor'}
                  </p>
                </div>

                <div className={`rounded-2xl p-5 border text-center ${
                  weather.aqi > 300 ? 'bg-purple-50 border-purple-200' :
                  weather.aqi > 200 ? 'bg-red-50 border-red-200' :
                  weather.aqi > 150 ? 'bg-orange-50 border-orange-200' :
                  weather.aqi > 100 ? 'bg-yellow-50 border-yellow-200' :
                  'bg-green-50 border-green-200'
                }`}>
                  <div className="text-3xl mb-2">🏭</div>
                  <p className="text-gray-600 text-sm mb-1">Air Quality</p>
                  <p className="text-2xl font-bold" style={{ color: '#355872' }}>{weather.aqi}</p>
                  {aqiInfo && (
                    <>
                      <p className={`text-xs font-semibold ${aqiInfo.color}`}>{aqiInfo.level}</p>
                      <p className="text-gray-500 text-xs mt-1">{aqiInfo.desc}</p>
                    </>
                  )}
                </div>
              </div>

              {/* Risk Summary */}
              <div className="bg-white rounded-2xl p-6 border border-gray-200">
                <h3 className="font-bold text-xl mb-4 flex items-center" style={{ color: '#355872' }}>
                  <span className="mr-2">📊</span> Risk Summary & Thresholds
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-3">
                    <h4 className="text-green-600 font-semibold">✅ Safe Conditions</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Temperature ≤ 35°C</li>
                      <li>• Rainfall ≤ 5mm</li>
                      <li>• AQI ≤ 150</li>
                      <li>• Normal working conditions</li>
                    </ul>
                  </div>
                  <div className="space-y-3">
                    <h4 className="text-yellow-600 font-semibold">⚠️ Warning Conditions</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Temperature 35-40°C</li>
                      <li>• Rainfall 5-10mm</li>
                      <li>• AQI 150-300</li>
                      <li>• Reduced efficiency expected</li>
                    </ul>
                  </div>
                  <div className="space-y-3">
                    <h4 className="text-red-600 font-semibold">🚨 Claim Triggers</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Temperature &gt; 40°C</li>
                      <li>• Rainfall &gt; 10mm</li>
                      <li>• AQI &gt; 300</li>
                      <li>• Automatic claim processing</li>
                    </ul>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Weather;