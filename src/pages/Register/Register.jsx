'use client';

import { AlertCircle, Eye, EyeOff, Lock, Mail, UserRound } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../components/Button/Button';
import FlexibleInput from '../../components/Input/Input';
import { useAuthStore } from '../../store/auth';

const validateNameField = (value) => {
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

const validateEmailField = (value) => {
  if (!value.trim()) {
    return 'Email is required';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(value)) {
    return 'Please enter a valid email address';
  }
  return '';
};

const validatePasswordField = (value) => {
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

const Register = () => {
  const { signup } = useAuthStore();
  const navigate = useNavigate();

  // Check if user is already authenticated
  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      navigate('/');
      return;
    }
  }, [navigate]);

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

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

  const validateName = useCallback((value) => validateNameField(value), []);
  const validateEmail = useCallback((value) => validateEmailField(value), []);
  const validatePassword = useCallback(
    (value) => validatePasswordField(value),
    []
  );

  const validateConfirmPassword = useCallback(
    (value) => {
      if (!value) {
        return 'Please confirm your password';
      }
      if (value !== password) {
        return 'Passwords do not match';
      }
      return '';
    },
    [password]
  );

  // Handle field changes and validate in real-time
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
  }, [
    confirmPassword,
    name,
    email,
    password,
    touchedFields,
    validateConfirmPassword,
    validateEmail,
    validateName,
    validatePassword,
  ]);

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
      setFormError('Please fix the form errors before submitting');
      return;
    }

    try {
      setLoading(true);
      setFormError('');

      const payload = {
        firstName: name.split(' ')[0],
        lastName: name.split(' ').slice(1).join(' ') || '',
        email,
        password,
      };

      await signup(payload);
      localStorage.setItem('email', email);
      navigate('/auth/verifyAccount');
    } catch (error) {
      console.error('Registration error:', error);
      // setFormError(
      //   error?.response?.data?.message ||
      //     'Registration failed. Please try again.'
      // );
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

  return (
    <div className="rounded-md p-5 min-w-[40%] text-left">
      <div className="flex text-white flex-col gap-y-10">
        <div className="text-[18px] font-light mb-6">
          <div className="text-[32px] font-semibold">
            Start by creating an account
          </div>
          Already have an account?{' '}
          <Link
            to="/auth/login"
            className="text-whatsapp-primaryGreen hover:underline cursor-pointer"
          >
            Log in
          </Link>
        </div>

        {formError && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 mb-4">
            <div className="flex items-center text-red-400 text-sm">
              <AlertCircle className="w-4 h-4 mr-2" />
              {formError}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-y-5">
          <FlexibleInput
            placeholder="Full Name"
            icon={UserRound}
            iconClass="text-whatsapp-primaryGreen"
            className="p-2 py-4 outline-none text-secondary border-none active:outline-none text-left text-[16px] text-white"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => handleBlur('name')}
            error={nameError}
            touched={touchedFields.name}
          />

          <FlexibleInput
            placeholder="Email"
            type="email"
            icon={Mail}
            iconClass="text-whatsapp-primaryGreen"
            className="p-2 py-4 outline-none text-secondary border-none active:outline-none text-left text-[16px] text-white"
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
              className="p-2 py-4 outline-none text-secondary border-none active:outline-none text-left text-[16px] text-white pr-12"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => handleBlur('password')}
              error={passwordError}
              touched={touchedFields.password}
            />
            <button
              type="button"
              onClick={togglePasswordVisibility}
              className="absolute right-4 top-4 text-spotify-gray-200 hover:text-white transition-colors z-10"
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
              className="p-2 py-4 outline-none text-secondary border-none active:outline-none text-left text-[16px] text-white pr-12"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              onBlur={() => handleBlur('confirmPassword')}
              error={confirmPasswordError}
              touched={touchedFields.confirmPassword}
            />
            <button
              type="button"
              onClick={toggleConfirmPasswordVisibility}
              className="absolute right-4 top-4 text-spotify-gray-200 hover:text-white transition-colors z-10"
            >
              {showConfirmPassword ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        <div className="flex gap-x-3">
          <Button
            text="Register Now"
            buttonClasses="text-[16px] w-full p-2 py-3 font-semibold rounded-lg"
            loading={loading}
            onClick={handleSignup}
            disabled={!isFormValid}
          />
        </div>
      </div>
    </div>
  );
};

Register.propTypes = {};

export { Register };
