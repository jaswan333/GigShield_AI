import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { policyAPI } from '../services/api';

const Plans = () => {
  const navigate = useNavigate();
  const [riskData, setRiskData] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    if (!userData.id) {
      navigate('/login');
      return;
    }
    setUser(userData);
    loadRiskData();
  }, [navigate]);

  const loadRiskData = async () => {
    try {
      const response = await policyAPI.getRiskPremium();
      setRiskData(response.data);
    } catch (error) {
      console.error('Failed to load risk data:', error);
    }
  };

  const plans = [
    {
      id: 'basic',
      name: 'Basic',
      basePrice: 15,
      coverage: 500,
      features: [
        'Weather disruption coverage',
        'Basic claim processing',
        'Email support'
      ]
    },
    {
      id: 'standard',
      name: 'Standard',
      basePrice: 30,
      coverage: 1000,
      features: [
        'All Basic features',
        'Priority claim processing',
        'Phone & email support',
        'Advanced weather alerts'
      ],
      popular: true
    },
    {
      id: 'premium',
      name: 'Premium',
      basePrice: 50,
      coverage: 2000,
      features: [
        'All Standard features',
        'Instant claim processing',
        '24/7 dedicated support',
        'Custom coverage options'
      ]
    }
  ];

  const getAISuggestedPlan = () => {
    if (!riskData) return 'standard';
    if (riskData.risk_level === 'High') return 'premium';
    if (riskData.risk_level === 'Medium') return 'standard';
    return 'basic';
  };

  const selectPlan = async (plan) => {
    setLoading(true);
    setSelectedPlan(plan);
    
    try {
      const response = await policyAPI.createPolicy({
        user_id: user.id,
        plan_type: plan.name
      });
      
      localStorage.setItem('policyData', JSON.stringify(response.data));
      
      setTimeout(() => {
        navigate('/home');
      }, 1000);
    } catch (error) {
      console.error('Failed to create policy:', error);
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F7F8F0' }}>
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-t-4 rounded-full animate-spin mx-auto mb-4" style={{ borderColor: '#9CD5FF', borderTopColor: '#7AAACE' }}></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: '#F7F8F0' }}>
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2" style={{ color: '#355872' }}>Choose Your Protection Plan</h1>
          <p className="text-xl text-gray-600">AI-powered insurance tailored for {user.name}</p>
          <p className="text-lg text-gray-500 mt-2">{user.platform} - {user.city}</p>
        </div>

        {riskData && (
          <div className="bg-white rounded-2xl p-6 mb-8 border border-gray-200 shadow-lg">
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 rounded-full p-3 mr-4" style={{ backgroundColor: '#7AAACE' }}>
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-semibold" style={{ color: '#355872' }}>AI Risk Assessment</h3>
                <p className="text-gray-600">Current risk level: <span className="font-bold" style={{ color: '#7AAACE' }}>{riskData.risk_level}</span></p>
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
              <p className="text-center" style={{ color: '#355872' }}>
                <strong>AI Recommendation:</strong> Based on current conditions, we suggest the{' '}
                <span className="font-bold" style={{ color: '#7AAACE' }}>
                  {plans.find(p => p.id === getAISuggestedPlan())?.name}
                </span> plan
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {plans.map((plan) => {
            const adjustedPrice = riskData ? Math.round(plan.basePrice * (riskData.risk_multiplier || 1)) : plan.basePrice;
            const isAISuggested = plan.id === getAISuggestedPlan();
            const isSelected = selectedPlan?.id === plan.id;
            
            return (
              <div 
                key={plan.id} 
                className={`relative bg-white rounded-2xl shadow-xl p-8 transform transition-all duration-300 hover:scale-105 border-2 ${
                  isAISuggested ? 'border-yellow-400' : 'border-gray-200'
                } ${
                  isSelected ? 'border-green-400' : ''
                }`}
              >
                {isAISuggested && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-yellow-400 text-yellow-900 px-4 py-2 rounded-full text-sm font-bold">
                      AI Recommended
                    </span>
                  </div>
                )}
                
                {plan.popular && (
                  <div className="absolute -top-4 right-4">
                    <span className="text-white px-3 py-1 rounded-full text-sm font-medium" style={{ backgroundColor: '#7AAACE' }}>
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="text-center">
                  <h3 className="text-2xl font-bold mb-4" style={{ color: '#355872' }}>{plan.name}</h3>
                  
                  <div className="mb-6">
                    <span className="text-5xl font-bold" style={{ color: '#7AAACE' }}>₹{adjustedPrice}</span>
                    <span className="text-gray-500 text-lg">/week</span>
                    {adjustedPrice !== plan.basePrice && (
                      <p className="text-sm text-gray-500 mt-2">
                        Base: ₹{plan.basePrice} (AI-adjusted for {riskData?.risk_level} risk)
                      </p>
                    )}
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4 mb-6 border border-gray-200">
                    <p className="text-2xl font-bold text-green-600">₹{plan.coverage}</p>
                    <p className="text-gray-600">Maximum Coverage</p>
                  </div>

                  <ul className="text-left space-y-3 mb-8">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center text-gray-700">
                        <svg className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => selectPlan(plan)}
                    disabled={loading && selectedPlan?.id === plan.id}
                    className={`w-full py-4 px-6 rounded-xl font-semibold text-lg transition-all duration-200 text-white ${
                      isAISuggested
                        ? 'bg-yellow-500 hover:bg-yellow-600'
                        : plan.popular
                        ? 'hover:opacity-90'
                        : 'hover:opacity-90'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                    style={!isAISuggested ? { backgroundColor: '#7AAACE' } : {}}
                    onMouseEnter={(e) => {
                      if (!isAISuggested && !loading) {
                        e.target.style.backgroundColor = '#6299BD';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isAISuggested && !loading) {
                        e.target.style.backgroundColor = '#7AAACE';
                      }
                    }}
                  >
                    {loading && selectedPlan?.id === plan.id ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                        Activating Plan...
                      </div>
                    ) : (
                      `Select ${plan.name} Plan`
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center">
          <button
            onClick={() => navigate('/login')}
            className="text-gray-600 hover:text-gray-800 transition-colors duration-200"
          >
            Back to Login
          </button>
        </div>
      </div>
    </div>
  );
};

export default Plans;