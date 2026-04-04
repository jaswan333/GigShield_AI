import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { authAPI } from '../services/api';

const PLATFORMS = ['Swiggy', 'Zomato'];

const InputField = ({ label, icon, ...props }) => (
  <div className="space-y-2">
    <label className="block text-gray-600 text-sm font-medium">{label}</label>
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg" style={{ color: '#7AAACE' }}>{icon}</span>
      <input
        {...props}
        className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-xl text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:border-transparent transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50"
        style={{ 
          '--tw-ring-color': '#7AAACE',
          '--tw-ring-opacity': '0.5'
        }}
        onFocus={(e) => {
          if (!props.disabled) {
            e.target.style.borderColor = '#7AAACE';
            e.target.style.boxShadow = '0 0 0 3px rgba(122, 170, 206, 0.1)';
          }
        }}
        onBlur={(e) => {
          e.target.style.borderColor = '#d1d5db';
          e.target.style.boxShadow = 'none';
        }}
      />
    </div>
  </div>
);

const SelectField = ({ label, icon, options, ...props }) => (
  <div className="space-y-2">
    <label className="block text-gray-600 text-sm font-medium">{label}</label>
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg z-10" style={{ color: '#7AAACE' }}>{icon}</span>
      <select
        {...props}
        className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:border-transparent transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50 appearance-none"
        style={{ 
          '--tw-ring-color': '#7AAACE',
          '--tw-ring-opacity': '0.5'
        }}
      >
        {options.map(option => (
          <option key={option.value || option} value={option.value || option}>
            {option.label || option}
          </option>
        ))}
      </select>
    </div>
  </div>
);

const StatCard = ({ icon, label, value, color = '#7AAACE' }) => (
  <div className="bg-white rounded-2xl p-5 border border-gray-200 text-center hover:border-gray-300 transition-all duration-300 hover:shadow-lg">
    <div className="text-3xl mb-2">{icon}</div>
    <p className="text-gray-600 text-sm mb-1">{label}</p>
    <p className="text-xl font-bold" style={{ color }}>{value}</p>
  </div>
);

const Profile = () => {
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', city: '', platform: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    setUser(userData);
    setFormData({
      name: userData.name || '',
      email: userData.email || '',
      phone: userData.phone || '',
      city: userData.city || '',
      platform: userData.platform || ''
    });
  }, []);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setMessage('');
  };

  const handleSave = async () => {
    setLoading(true);
    setMessage('');
    try {
      // In a real app, this would call the API
      // await authAPI.updateUser(user.id, formData);
      
      const updatedUser = { ...user, ...formData };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      setIsEditing(false);
      setMessage('✅ Profile updated successfully!');
    } catch (error) {
      setMessage('❌ Error updating profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      city: user.city || '',
      platform: user.platform || ''
    });
    setIsEditing(false);
    setMessage('');
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const getPlatformIcon = (platform) => {
    if (platform === 'Swiggy') return '🍔';
    if (platform === 'Zomato') return '🍕';
    return '🚚';
  };

  return (
    <div className="flex">
      <Sidebar />
      <div className="ml-64 flex-1 min-h-screen" style={{ backgroundColor: '#F7F8F0' }}>
        <div className="p-8 max-w-6xl mx-auto">

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-1 flex items-center" style={{ color: '#355872' }}>
              <span className="mr-3">👤</span>
              Profile Settings
            </h1>
            <p className="text-gray-600">Manage your account information and preferences</p>
          </div>

          {/* Message */}
          {message && (
            <div className={`mb-6 p-4 rounded-xl border ${
              message.startsWith('✅') 
                ? 'bg-green-50 border-green-200 text-green-700' 
                : 'bg-red-50 border-red-200 text-red-700'
            }`}>
              {message}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Profile Card */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white rounded-2xl p-6 border border-gray-200 text-center">
                <div className="w-24 h-24 rounded-full flex items-center justify-center text-2xl font-bold text-white mx-auto mb-4 shadow-lg" style={{ backgroundColor: '#7AAACE' }}>
                  {getInitials(user?.name)}
                </div>
                <h2 className="text-xl font-bold mb-1" style={{ color: '#355872' }}>{user?.name || 'User'}</h2>
                <p className="text-gray-600 text-sm mb-1 flex items-center justify-center">
                  <span className="mr-1">{getPlatformIcon(user?.platform)}</span>
                  {user?.platform || 'Delivery Driver'}
                </p>
                <p className="text-gray-500 text-xs mb-4">
                  {user?.city}
                </p>
                
                <div className="space-y-2 text-sm mb-6">
                  <div className="flex items-center justify-center space-x-2 text-gray-600">
                    <span>📧</span>
                    <span className="truncate">{user?.email}</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2 text-gray-600">
                    <span>📱</span>
                    <span>{user?.phone || 'Not provided'}</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2 text-gray-600">
                    <span>📍</span>
                    <span>{user?.city || 'Not provided'}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  {!isEditing ? (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="w-full bg-blue-50 hover:bg-blue-100 border border-blue-200 hover:border-blue-300 py-2.5 px-4 rounded-xl transition-all duration-200 text-sm font-medium"
                      style={{ color: '#7AAACE' }}
                    >
                      ✏️ Edit Profile
                    </button>
                  ) : (
                    <div className="space-y-2">
                      <button
                        onClick={handleSave}
                        disabled={loading}
                        className="w-full bg-green-50 hover:bg-green-100 border border-green-200 hover:border-green-300 text-green-700 py-2.5 px-4 rounded-xl transition-all duration-200 text-sm font-medium disabled:opacity-50"
                      >
                        {loading ? '⏳ Saving...' : '💾 Save Changes'}
                      </button>
                      <button
                        onClick={handleCancel}
                        className="w-full bg-gray-50 hover:bg-gray-100 border border-gray-200 hover:border-gray-300 text-gray-700 py-2.5 px-4 rounded-xl transition-all duration-200 text-sm font-medium"
                      >
                        ❌ Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Account Stats */}
              <div className="bg-white rounded-2xl p-6 border border-gray-200">
                <h3 className="font-bold mb-4 flex items-center" style={{ color: '#355872' }}>
                  <span className="mr-2">📊</span> Account Stats
                </h3>
                <div className="space-y-4">
                  <StatCard icon="📅" label="Member Since" value="Jan 2024" />
                  <StatCard icon="🛡️" label="Active Policies" value="1" color="#10B981" />
                  <StatCard icon="📋" label="Total Claims" value="0" />
                </div>
              </div>
            </div>

            {/* Profile Form */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-2xl p-6 border border-gray-200">
                <h3 className="text-xl font-bold mb-6 flex items-center" style={{ color: '#355872' }}>
                  <span className="mr-2">📝</span> Personal Information
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InputField
                    label="Full Name"
                    icon="👤"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={!isEditing}
                    placeholder="Enter your full name"
                  />
                  
                  <InputField
                    label="Email Address"
                    icon="📧"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={!isEditing}
                    placeholder="Enter your email"
                  />
                  
                  <InputField
                    label="Phone Number"
                    icon="📱"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={!isEditing}
                    placeholder="Enter your phone number"
                  />
                  
                  <InputField
                    label="City"
                    icon="📍"
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    disabled={!isEditing}
                    placeholder="Enter your city"
                  />
                  
                  <SelectField
                    label="Platform"
                    icon="🏢"
                    name="platform"
                    value={formData.platform}
                    onChange={handleChange}
                    disabled={!isEditing}
                    options={[{ value: '', label: 'Select Platform' }, ...PLATFORMS.map(p => ({ value: p, label: p }))]}
                  />
                </div>
              </div>

              {/* Security Settings */}
              <div className="bg-white rounded-2xl p-6 border border-gray-200">
                <h3 className="text-xl font-bold mb-6 flex items-center" style={{ color: '#355872' }}>
                  <span className="mr-2">🔒</span> Security & Privacy
                </h3>
                
                <div className="space-y-4">
                  <button className="w-full text-left p-4 bg-gray-50 rounded-xl border border-gray-200 hover:border-gray-300 hover:bg-gray-100 transition-all duration-200 group">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#9CD5FF' }}>
                          <span className="text-lg">🔑</span>
                        </div>
                        <div>
                          <p className="font-medium" style={{ color: '#355872' }}>Change Password</p>
                          <p className="text-gray-600 text-sm">Update your account password</p>
                        </div>
                      </div>
                      <span className="text-gray-400 group-hover:text-gray-600 transition-colors duration-200">→</span>
                    </div>
                  </button>
                  
                  <button className="w-full text-left p-4 bg-gray-50 rounded-xl border border-gray-200 hover:border-gray-300 hover:bg-gray-100 transition-all duration-200 group">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-green-100">
                          <span className="text-lg">🔐</span>
                        </div>
                        <div>
                          <p className="font-medium" style={{ color: '#355872' }}>Two-Factor Authentication</p>
                          <p className="text-gray-600 text-sm">Add an extra layer of security</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full border border-red-200">Disabled</span>
                        <span className="text-gray-400 group-hover:text-gray-600 transition-colors duration-200">→</span>
                      </div>
                    </div>
                  </button>
                  
                  <button className="w-full text-left p-4 bg-gray-50 rounded-xl border border-gray-200 hover:border-gray-300 hover:bg-gray-100 transition-all duration-200 group">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#9CD5FF' }}>
                          <span className="text-lg">📱</span>
                        </div>
                        <div>
                          <p className="font-medium" style={{ color: '#355872' }}>Login Activity</p>
                          <p className="text-gray-600 text-sm">View recent login sessions</p>
                        </div>
                      </div>
                      <span className="text-gray-400 group-hover:text-gray-600 transition-colors duration-200">→</span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Preferences */}
              <div className="bg-white rounded-2xl p-6 border border-gray-200">
                <h3 className="text-xl font-bold mb-6 flex items-center" style={{ color: '#355872' }}>
                  <span className="mr-2">⚙️</span> Preferences
                </h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
                    <div>
                      <p className="font-medium" style={{ color: '#355872' }}>Email Notifications</p>
                      <p className="text-gray-600 text-sm">Receive claim updates via email</p>
                    </div>
                    <div className="w-12 h-6 bg-green-500 rounded-full relative cursor-pointer">
                      <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 right-0.5 transition-all duration-200 shadow-sm"></div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
                    <div>
                      <p className="font-medium" style={{ color: '#355872' }}>Weather Alerts</p>
                      <p className="text-gray-600 text-sm">Get notified of high-risk conditions</p>
                    </div>
                    <div className="w-12 h-6 bg-green-500 rounded-full relative cursor-pointer">
                      <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 right-0.5 transition-all duration-200 shadow-sm"></div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
                    <div>
                      <p className="font-medium" style={{ color: '#355872' }}>Auto-Claim Processing</p>
                      <p className="text-gray-600 text-sm">Automatically process eligible claims</p>
                    </div>
                    <div className="w-12 h-6 bg-green-500 rounded-full relative cursor-pointer">
                      <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 right-0.5 transition-all duration-200 shadow-sm"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;