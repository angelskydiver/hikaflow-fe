import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Code,
  Eye,
  EyeOff,
  Globe,
  Lock,
  Mail,
  Shield,
  UserRound,
  Users,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Button from '../../components/Button/Button';
import FlexibleInput from '../../components/Input/Input';
import { Error, Success } from '../../config/helpers/toast-helper';
import { getAffiliateUserById } from '../../service/affiliate';
import { useAuthStore } from '../../store/auth';

// Product showcase carousel data
const productFeatures = [
  {
    id: 1,
    title: 'Code Analysis & Insights',
    description:
      'Get detailed code quality reports, complexity analysis, and improvement suggestions for your repositories.',
    icon: Code,
    gradient: 'from-blue-500 via-purple-500 to-pink-500',
    features: [
      'Code Quality Metrics',
      'Complexity Analysis',
      'Security Scanning',
      'Performance Insights',
    ],
  },
  {
    id: 2,
    title: 'Real-time Collaboration',
    description:
      'Collaborate seamlessly with your team through integrated tools and real-time code reviews.',
    icon: Users,
    gradient: 'from-green-500 via-teal-500 to-blue-500',
    features: [
      'Team Collaboration',
      'Real-time Reviews',
      'Unified Dashboard',
      'Activity Tracking',
    ],
  },
  {
    id: 3,
    title: 'Advanced Analytics',
    description:
      'Track your development progress with comprehensive analytics and performance metrics.',
    icon: BarChart3,
    gradient: 'from-orange-500 via-red-500 to-pink-500',
    features: [
      'Development Metrics',
      'Progress Tracking',
      'Custom Reports',
      'Trend Analysis',
    ],
  },
  {
    id: 4,
    title: 'Enterprise Security',
    description:
      'Enterprise-grade security with advanced threat detection and compliance monitoring.',
    icon: Shield,
    gradient: 'from-purple-500 via-indigo-500 to-blue-500',
    features: [
      'Threat Detection',
      'Compliance Monitoring',
      'Access Control',
      'Audit Logs',
    ],
  },
  {
    id: 5,
    title: 'AI-Powered Automation',
    description:
      'Leverage AI to automate code reviews, testing, and deployment processes.',
    icon: Zap,
    gradient: 'from-yellow-500 via-orange-500 to-red-500',
    features: [
      'Automated Reviews',
      'Smart Testing',
      'CI/CD Integration',
      'Intelligent Suggestions',
    ],
  },
  {
    id: 6,
    title: 'Global Scalability',
    description:
      'Scale your development workflow globally with distributed infrastructure and cloud integration.',
    icon: Globe,
    gradient: 'from-teal-500 via-green-500 to-blue-500',
    features: [
      'Global Infrastructure',
      'Cloud Integration',
      'Auto Scaling',
      'Multi-region Support',
    ],
  },
];

// Premium Carousel Component
const PremiumCarousel = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  // Auto-play functionality
  useEffect(() => {
    if (!isAutoPlaying) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % productFeatures.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [isAutoPlaying]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % productFeatures.length);
  };

  const prevSlide = () => {
    setCurrentSlide(
      (prev) => (prev - 1 + productFeatures.length) % productFeatures.length
    );
  };

  const currentFeature = productFeatures[currentSlide];

  return (
    <div
      className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900/50 via-black/30 to-gray-900/50 backdrop-blur-xl border border-gray-700/30 p-8"
      onMouseEnter={() => setIsAutoPlaying(false)}
      onMouseLeave={() => setIsAutoPlaying(true)}
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-whatsapp-primaryGreen/20 to-transparent"></div>
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-whatsapp-primaryGreen/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl"></div>
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div
              className={`p-4 rounded-2xl bg-gradient-to-r ${currentFeature.gradient} shadow-2xl`}
            >
              <currentFeature.icon className="w-8 h-8 text-white" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-white mb-3">
            {currentFeature.title}
          </h3>
          <p className="text-gray-300 text-lg leading-relaxed max-w-2xl mx-auto">
            {currentFeature.description}
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          {currentFeature.features.map((feature, index) => (
            <div
              key={index}
              className="flex items-center space-x-3 bg-gray-800/30 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30 hover:border-whatsapp-primaryGreen/30 transition-all duration-300"
            >
              <CheckCircle className="w-5 h-5 text-whatsapp-primaryGreen flex-shrink-0" />
              <span className="text-gray-200 font-medium">{feature}</span>
            </div>
          ))}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={prevSlide}
            className="p-3 rounded-full bg-gray-800/50 hover:bg-gray-700/50 border border-gray-600/50 hover:border-whatsapp-primaryGreen/50 transition-all duration-300 group"
          >
            <ChevronLeft className="w-5 h-5 text-gray-400 group-hover:text-whatsapp-primaryGreen" />
          </button>

          {/* Dots Indicator */}
          <div className="flex space-x-2">
            {productFeatures.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  index === currentSlide
                    ? 'bg-whatsapp-primaryGreen shadow-lg shadow-whatsapp-primaryGreen/50'
                    : 'bg-gray-600 hover:bg-gray-500'
                }`}
              />
            ))}
          </div>

          <button
            onClick={nextSlide}
            className="p-3 rounded-full bg-gray-800/50 hover:bg-gray-700/50 border border-gray-600/50 hover:border-whatsapp-primaryGreen/50 transition-all duration-300 group"
          >
            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-whatsapp-primaryGreen" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="absolute bottom-0 left-0 w-full h-1 bg-gray-800/50">
        <div
          className={`h-full bg-gradient-to-r ${currentFeature.gradient} transition-all duration-4000 ease-linear`}
          style={{
            width: isAutoPlaying ? '100%' : '0%',
            animation: isAutoPlaying
              ? `progress 4000ms linear infinite`
              : 'none',
          }}
        />
      </div>

      <style jsx>{`
        @keyframes progress {
          0% {
            width: 0%;
          }
          100% {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

const ReferralRegister = () => {
  const { signup } = useAuthStore();
  const navigate = useNavigate();
  const { affiliateId } = useParams();

  // Check if user is already authenticated
  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      navigate('/');
      return;
    }
  }, [navigate]);

  // Affiliate info state
  const [affiliateInfo, setAffiliateInfo] = useState(null);
  const [isLoadingAffiliate, setIsLoadingAffiliate] = useState(true);
  const [affiliateError, setAffiliateError] = useState('');

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Field validation states
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');
  const [touchedFields, setTouchedFields] = useState({
    name: false,
    email: false,
    password: false,
    confirmPassword: false,
  });

  // Fetch affiliate info on component mount
  useEffect(() => {
    const fetchAffiliateInfo = async () => {
      if (!affiliateId) {
        setAffiliateError('Invalid referral link');
        setIsLoadingAffiliate(false);
        return;
      }

      try {
        setIsLoadingAffiliate(true);
        const response = await getAffiliateUserById(affiliateId);

        if (response.success) {
          setAffiliateInfo(response.affiliate);
        } else {
          setAffiliateError('Referral partner not found');
        }
      } catch (error) {
        console.error('Error fetching affiliate:', error);
        setAffiliateError('Unable to load referral information');
      } finally {
        setIsLoadingAffiliate(false);
      }
    };

    fetchAffiliateInfo();
  }, [affiliateId]);

  // Validation functions
  const validateName = (value) => {
    if (!value.trim()) {
      return 'Name is required';
    }
    if (value.trim().length < 3) {
      return 'Name must be at least 3 characters';
    }
    if (!/^[A-Za-z\s]+$/.test(value)) {
      return 'Name should contain only letters and spaces';
    }
    return '';
  };

  const validateEmail = (value) => {
    if (!value.trim()) {
      return 'Email is required';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      return 'Please enter a valid email address';
    }
    return '';
  };

  const validatePassword = (value) => {
    if (!value) {
      return 'Password is required';
    }
    if (value.length < 6) {
      return 'Password must be at least 6 characters';
    }
    if (!/[A-Z]/.test(value)) {
      return 'Password must include at least one uppercase letter';
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(value)) {
      return 'Password must include at least one special character';
    }
    return '';
  };

  const validateConfirmPassword = (value) => {
    if (!value) {
      return 'Please confirm your password';
    }
    if (value !== password) {
      return 'Passwords do not match';
    }
    return '';
  };

  // Real-time validation
  useEffect(() => {
    if (touchedFields.name) {
      setNameError(validateName(name));
    }
    if (touchedFields.email) {
      setEmailError(validateEmail(email));
    }
    if (touchedFields.password) {
      setPasswordError(validatePassword(password));
    }
    if (touchedFields.confirmPassword) {
      setConfirmPasswordError(validateConfirmPassword(confirmPassword));
    }
  }, [name, email, password, confirmPassword, touchedFields]);

  const handleBlur = (field) => {
    setTouchedFields((prev) => ({ ...prev, [field]: true }));
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const handleSignup = async () => {
    // Mark all fields as touched for validation
    const allTouched = {
      name: true,
      email: true,
      password: true,
      confirmPassword: true,
    };
    setTouchedFields(allTouched);

    // Validate all fields
    const nameValidation = validateName(name);
    const emailValidation = validateEmail(email);
    const passwordValidation = validatePassword(password);
    const confirmPasswordValidation = validateConfirmPassword(confirmPassword);

    setNameError(nameValidation);
    setEmailError(emailValidation);
    setPasswordError(passwordValidation);
    setConfirmPasswordError(confirmPasswordValidation);

    if (
      nameValidation ||
      emailValidation ||
      passwordValidation ||
      confirmPasswordValidation
    ) {
      Error('Please fix the form errors before submitting');
      return;
    }

    try {
      setLoading(true);

      const payload = {
        firstName: name.split(' ')[0],
        lastName: name.split(' ').slice(1).join(' ') || '',
        email,
        password,
        partnerId: affiliateId, // Include the affiliate ID for referral tracking
      };

      await signup(payload);
      localStorage.setItem('email', email);
      Success(
        `Welcome! You've been referred by ${
          affiliateInfo?.name || 'our partner'
        }`
      );
      navigate('/auth/verifyAccount');
    } catch (error) {
      console.error('Registration error:', error);
      Error(
        error?.response?.data?.message ||
          'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const isFormValid =
    !nameError &&
    !emailError &&
    !passwordError &&
    !confirmPasswordError &&
    name &&
    email &&
    password &&
    confirmPassword;

  if (isLoadingAffiliate) {
    return (
      <div className="bg-whatsapp-black h-[100vh] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-whatsapp-primaryGreen mx-auto"></div>
          <p className="text-white mt-4">Loading referral information...</p>
        </div>
      </div>
    );
  }

  if (affiliateError) {
    return (
      <div className="bg-whatsapp-black h-[100vh] flex items-center justify-center p-4">
        <div className="max-w-md mx-auto text-center bg-gray-800/30 backdrop-blur-xl rounded-3xl p-8 border border-gray-700/50">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">
            Invalid Referral Link
          </h2>
          <p className="text-gray-300 mb-6">{affiliateError}</p>
          <Link to="/auth/signup">
            <Button
              text="Continue to Regular Signup"
              className="bg-gradient-to-r from-whatsapp-primaryGreen to-green-600 hover:from-green-600 hover:to-green-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105"
            />
          </Link>
        </div>
      </div>
    );
  }

  // Check if affiliate has 5 or more active users to show partner stats
  const shouldShowPartnerStats = (affiliateInfo?.activeReferrals || 0) >= 5;

  return (
    <div className="grid grid-cols-2 py-auto bg-whatsapp-black h-[100vh] w-100% overflow-auto scroll-bar">
      <div
        className="text-2xl font-semibold my-auto relative"
        style={{ color: 'var(--text-color)' }}
      >
        {/* Left section with partner info or carousel */}
        <div className="p-8 lg:p-12 flex items-center justify-center">
          {shouldShowPartnerStats ? (
            <PremiumCarousel />
          ) : (
            <div className="max-w-md mx-auto space-y-6">
              {/* Partner Introduction */}
              <div className="text-center mb-8">
                <div className="flex items-center justify-center mb-4">
                  <div className="w-16 h-16 bg-whatsapp-primaryGreen rounded-full flex items-center justify-center">
                    <Users className="w-8 h-8 text-white" />
                  </div>
                </div>
                <h1 className="text-3xl font-bold text-white mb-2">
                  You've been invited by
                </h1>
                <h2 className="text-2xl font-bold text-whatsapp-primaryGreen">
                  {affiliateInfo?.name}
                </h2>
                <p className="text-gray-300 mt-2">
                  Trusted Partner since{' '}
                  {new Date(affiliateInfo?.createdAt).toLocaleDateString()}
                </p>
              </div>

              {/* Partner Benefits */}
              <div className="bg-gray-800/30 backdrop-blur-xl rounded-3xl p-6 border border-gray-700/50">
                <h3 className="text-lg font-semibold text-white mb-4 text-center">
                  🎉 Exclusive Referral Benefits
                </h3>
                <ul className="space-y-3">
                  <li className="flex items-start text-gray-300">
                    <CheckCircle className="w-5 h-5 text-whatsapp-primaryGreen mr-3 mt-0.5 flex-shrink-0" />
                    <span>
                      <strong className="text-white">
                        15 days exclusive premium trial
                      </strong>{' '}
                      with no credit card required
                    </span>
                  </li>
                  <li className="flex items-start text-gray-300">
                    <CheckCircle className="w-5 h-5 text-whatsapp-primaryGreen mr-3 mt-0.5 flex-shrink-0" />
                    <span>Priority customer support from our team</span>
                  </li>
                  <li className="flex items-start text-gray-300">
                    <CheckCircle className="w-5 h-5 text-whatsapp-primaryGreen mr-3 mt-0.5 flex-shrink-0" />
                    <span>Access to exclusive partner community</span>
                  </li>
                  <li className="flex items-start text-gray-300">
                    <CheckCircle className="w-5 h-5 text-whatsapp-primaryGreen mr-3 mt-0.5 flex-shrink-0" />
                    <span>Early access to new features</span>
                  </li>
                  <li className="flex items-start text-gray-300">
                    <CheckCircle className="w-5 h-5 text-whatsapp-primaryGreen mr-3 mt-0.5 flex-shrink-0" />
                    <span>Personalized onboarding experience</span>
                  </li>
                </ul>
              </div>

              {/* Trust Indicator */}
              <div className="text-center">
                <div className="flex items-center justify-center space-x-2 text-gray-400">
                  <Shield className="w-5 h-5 text-whatsapp-primaryGreen" />
                  <span className="text-sm">
                    Trusted by 500+ software teams using HikaFlow daily
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-[80px]">
        <div className="max-w-[90%] md:max-w-[521px] mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white mb-2">
              Create Your Account
            </h2>
            <p className="text-gray-300">
              Join 500+ software teams using HikaFlow daily
            </p>
          </div>

          <div className="bg-gray-800/30 backdrop-blur-xl rounded-3xl p-8 border border-gray-700/50">
            <div className="space-y-6">
              <FlexibleInput
                placeholder="Full Name"
                icon={UserRound}
                iconClass="text-whatsapp-primaryGreen"
                className="bg-gray-700/50 border-gray-600/50 text-white placeholder:text-gray-400 focus:border-whatsapp-primaryGreen focus:ring-whatsapp-primaryGreen/20"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={() => handleBlur('name')}
                error={nameError}
                touched={touchedFields.name}
              />

              <FlexibleInput
                placeholder="Email Address"
                type="email"
                icon={Mail}
                iconClass="text-whatsapp-primaryGreen"
                className="bg-gray-700/50 border-gray-600/50 text-white placeholder:text-gray-400 focus:border-whatsapp-primaryGreen focus:ring-whatsapp-primaryGreen/20"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => handleBlur('email')}
                error={emailError}
                touched={touchedFields.email}
              />

              <div className="relative">
                <FlexibleInput
                  placeholder="Password"
                  type={showPassword ? 'text' : 'password'}
                  icon={Lock}
                  iconClass="text-whatsapp-primaryGreen"
                  className="bg-gray-700/50 border-gray-600/50 text-white placeholder:text-gray-400 focus:border-whatsapp-primaryGreen focus:ring-whatsapp-primaryGreen/20 pr-12"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => handleBlur('password')}
                  error={passwordError}
                  touched={touchedFields.password}
                />
                <button
                  type="button"
                  onClick={togglePasswordVisibility}
                  className="absolute right-3 top-4 text-gray-400 hover:text-white transition-colors z-10"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>

              <div className="relative">
                <FlexibleInput
                  placeholder="Confirm Password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  icon={Lock}
                  iconClass="text-whatsapp-primaryGreen"
                  className="bg-gray-700/50 border-gray-600/50 text-white placeholder:text-gray-400 focus:border-whatsapp-primaryGreen focus:ring-whatsapp-primaryGreen/20 pr-12"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  onBlur={() => handleBlur('confirmPassword')}
                  error={confirmPasswordError}
                  touched={touchedFields.confirmPassword}
                />
                <button
                  type="button"
                  onClick={toggleConfirmPasswordVisibility}
                  className="absolute right-3 top-4 text-gray-400 hover:text-white transition-colors z-10"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>

              <Button
                text="Create Account"
                onClick={handleSignup}
                loading={loading}
                disabled={!isFormValid}
                className="w-full bg-gradient-to-r from-whatsapp-primaryGreen to-green-600 hover:from-green-600 hover:to-green-700 text-white py-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                icon={ArrowRight}
              />

              <div className="text-center">
                <p className="text-xs text-gray-400">
                  By creating an account, you agree to our{' '}
                  <a
                    href="#"
                    className="text-whatsapp-primaryGreen hover:underline"
                  >
                    Terms of Service
                  </a>{' '}
                  and{' '}
                  <a
                    href="#"
                    className="text-whatsapp-primaryGreen hover:underline"
                  >
                    Privacy Policy
                  </a>
                </p>
              </div>

              <div className="text-center pt-4 border-t border-gray-700/50">
                <p className="text-gray-300">
                  Already have an account?{' '}
                  <Link
                    to="/auth/login"
                    className="text-whatsapp-primaryGreen hover:text-green-400 font-semibold transition-colors"
                  >
                    Sign in
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export { ReferralRegister };
