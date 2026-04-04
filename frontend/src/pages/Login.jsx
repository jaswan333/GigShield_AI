import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';

const PLATFORMS = ['Swiggy', 'Zomato'];

const InputField = ({ icon, ...props }) => (
  <div className="relative">
    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg" style={{ color: '#7AAACE' }}>{icon}</span>
    <input
      {...props}
      className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-xl text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:border-transparent transition-all duration-200 text-sm"
      style={{ 
        '--tw-ring-color': '#7AAACE',
        '--tw-ring-opacity': '0.5'
      }}
      onFocus={(e) => {
        e.target.style.borderColor = '#7AAACE';
        e.target.style.boxShadow = '0 0 0 3px rgba(122, 170, 206, 0.1)';
      }}
      onBlur={(e) => {
        e.target.style.borderColor = '#d1d5db';
        e.target.style.boxShadow = 'none';
      }}
    />
  </div>
);

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '', password: '', name: '', phone: '', city: '', platform: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      if (isLogin) {
        const res = await authAPI.login(formData.email, formData.password);
        // Backend returns { message: "...", user: {...} }
        const userData = res.data.user || res.data;
        localStorage.setItem('user', JSON.stringify(userData));
        navigate('/home');
      } else {
        // Set default occupation as delivery for all users
        const registrationData = {
          ...formData,
          occupation: 'delivery'
        };
        const res = await authAPI.register(registrationData);
        setIsLogin(true);
        setFormData({ email: formData.email, password: '', name: '', phone: '', city: '', platform: '' });
        setError('✅ Registration successful! Please login.');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (loginMode) => {
    setIsLogin(loginMode);
    setError('');
    setFormData({ email: '', password: '', name: '', phone: '', city: '', platform: '' });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden" style={{ backgroundColor: '#F7F8F0' }}>
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full blur-3xl opacity-20" style={{ backgroundColor: '#9CD5FF' }}></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full blur-3xl opacity-20" style={{ backgroundColor: '#7AAACE' }}></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl shadow-2xl mb-4" style={{ backgroundColor: '#7AAACE' }}>
            <span className="text-3xl text-white">🛡️</span>
          </div>
          <h1 className="text-3xl font-bold" style={{ color: '#355872' }}>
            GigShield AI
          </h1>
          <p className="text-gray-600 text-sm mt-1">Parametric Insurance Platform</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => switchMode(true)}
              className={`flex-1 py-4 text-sm font-semibold transition-all duration-200 ${
                isLogin 
                  ? 'text-white border-b-2' 
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
              }`}
              style={isLogin ? { 
                backgroundColor: '#7AAACE', 
                borderBottomColor: '#355872' 
              } : {}}
            >
              Sign In
            </button>
            <button
              onClick={() => switchMode(false)}
              className={`flex-1 py-4 text-sm font-semibold transition-all duration-200 ${
                !isLogin 
                  ? 'text-white border-b-2' 
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
              }`}
              style={!isLogin ? { 
                backgroundColor: '#7AAACE', 
                borderBottomColor: '#355872' 
              } : {}}
            >
              Create Account
            </button>
          </div>

          <div className="p-6">
            {error && (
              <div className={`mb-4 p-3 rounded-lg text-sm ${error.startsWith('✅') ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-red-50 border border-red-200 text-red-700'}`}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {isLogin ? (
                <>
                  <InputField icon="📧" type="email" name="email" placeholder="Email address" value={formData.email} onChange={handleChange} required />
                  <InputField icon="🔒" type="password" name="password" placeholder="Password" value={formData.password} onChange={handleChange} required />
                </>
              ) : (
                <>
                  <InputField icon="👤" type="text" name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} required />
                  <InputField icon="📧" type="email" name="email" placeholder="Email address" value={formData.email} onChange={handleChange} required />
                  <InputField icon="🔒" type="password" name="password" placeholder="Create Password" value={formData.password} onChange={handleChange} required />
                  <InputField icon="📱" type="tel" name="phone" placeholder="Phone Number" value={formData.phone} onChange={handleChange} required />
                  <InputField icon="📍" type="text" name="city" placeholder="Your City (e.g. Mumbai)" value={formData.city} onChange={handleChange} required />
                  
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg" style={{ color: '#7AAACE' }}>🏢</span>
                    <select name="platform" value={formData.platform} onChange={handleChange} required
                      className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:border-transparent transition-all duration-200 text-sm appearance-none"
                      style={{ 
                        '--tw-ring-color': '#7AAACE',
                        '--tw-ring-opacity': '0.5'
                      }}>
                      <option value="">Select Platform</option>
                      {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                </>
              )}

              <div className="pt-2">
                <button type="submit" disabled={loading}
                  className="w-full py-3 text-white rounded-xl font-semibold text-sm transition-all duration-200 disabled:opacity-50 shadow-lg"
                  style={{ backgroundColor: '#7AAACE' }}
                  onMouseEnter={(e) => !loading && (e.target.style.backgroundColor = '#6299BD')}
                  onMouseLeave={(e) => !loading && (e.target.style.backgroundColor = '#7AAACE')}>
                  {loading ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                      Processing...
                    </span>
                  ) : isLogin ? 'Sign In →' : 'Create Account →'}
                </button>
              </div>
            </form>
          </div>
        </div>

        <p className="text-center text-gray-500 text-xs mt-6">
          🔒 Secured by GigShield AI • Parametric Insurance Platform
        </p>
      </div>
    </div>
  );
};

export default Login;