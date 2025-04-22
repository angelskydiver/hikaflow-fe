// import { Lock, Mail, UserRound } from 'lucide-react';
// import React, { useState } from 'react';
// import { Link, useNavigate } from 'react-router-dom';
// import Button from '../../components/Button/Button';
// import FlexibleInput from '../../components/Input/Input';
// import { Error } from '../../config/helpers/toast-helper';
// import { useAuthStore } from '../../store/auth';

// const Register = (props) => {
//   const { signup } = useAuthStore();

//   let navigate = useNavigate();

//   const [name, setName] = useState('');
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [loading, setLoading] = useState(true);

//   let handleSignup = async () => {
//     try {
//       if (!name.length || !email.length || !password.length) {
//         Error(`All fields are required`);
//         return;
//       }
//       setLoading(true);

//       let payload = {
//         firstName: name.split(' ')[0],
//         lastName: name.split(' ').slice(1).join(' '),
//         email,
//         password,
//       };
//       console.log(payload);
//       await signup(payload);
//       localStorage.setItem('email', email);
//       setLoading(false);
//       navigate('/auth/verifyAccount');
//     } catch (error) {
//       setLoading(false);
//       console.log(error);
//     }
//   };
//   return (
//     <div className="rounded-md p-5 min-w-[40%] text-left">
//       <div className="flex text-white flex-col gap-y-10">
//         <div className="text-[18px] font-light mb-6">
//           <div className="text-[32px] font-semibold">
//             Start by creating an account
//           </div>
//           Already have an account?{' '}
//           <Link
//             to="/auth/login"
//             className="text-whatsapp-primaryGreen hover:underline cursor-pointer"
//           >
//             Log in
//           </Link>
//         </div>
//         <div className="h-[240px] flex flex-col gap-y-5">
//           <FlexibleInput
//             placeholder="Name"
//             icon={UserRound}
//             iconClass="text-whatsapp-primaryGreen"
//             className={
//               ' p-2 py-4 outline-none text-secondary border-none active:outline-none text-left text-[16px] text-white'
//             }
//             value={name}
//             onChange={(e) => setName(e.target.value)}
//           />
//           <FlexibleInput
//             placeholder="Email"
//             type="email"
//             icon={Mail}
//             iconClass="text-whatsapp-primaryGreen"
//             className={
//               ' p-2 py-4  outline-none text-secondary border-none active:outline-none text-left text-[16px] text-white'
//             }
//             value={email}
//             onChange={(e) => setEmail(e.target.value)}
//           />
//           <FlexibleInput
//             placeholder="Password"
//             type="password"
//             icon={Lock}
//             iconClass="text-whatsapp-primaryGreen"
//             className={
//               ' p-2 py-4  outline-none text-secondary border-none active:outline-none text-left text-[16px] text-white'
//             }
//             value={password}
//             onChange={(e) => setPassword(e.target.value)}
//           />
//         </div>
//         <div className="flex gap-x-3">
//           <Button
//             text={'Register Now'}
//             buttonClasses={
//               'text-[16px] w-full p-2 py-3 font-semibold rounded-lg'
//             }
//             loading={loading}
//             onClick={handleSignup}
//             disabled={!name.length || !email.length || !password.length}
//           />
//         </div>
//       </div>
//     </div>
//   );
// };

// Register.propTypes = {};

// export { Register };

'use client';

'use client';

import {
  AlertCircle,
  ArrowRight,
  CheckCircle,
  Eye,
  EyeOff,
  Lock,
  Mail,
  UserRound,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../components/Button/Button';
import FlexibleInput from '../../components/Input/Input';
import { useAuthStore } from '../../store/auth';

const Register = () => {
  const { signup } = useAuthStore();
  const navigate = useNavigate();

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  // Field validation states
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [touchedFields, setTouchedFields] = useState({
    name: false,
    email: false,
    password: false,
  });

  // Validate name field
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

  // Validate email field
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

  // Validate password field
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

  // Handle field changes and validate in real-time
  useEffect(() => {
    if (touchedFields.name) {
      setNameError(validateName(name));
    }
  }, [name, touchedFields.name]);

  useEffect(() => {
    if (touchedFields.email) {
      setEmailError(validateEmail(email));
    }
  }, [email, touchedFields.email]);

  useEffect(() => {
    if (touchedFields.password) {
      setPasswordError(validatePassword(password));
    }
  }, [password, touchedFields.password]);

  // Mark field as touched when it loses focus
  const handleBlur = (field) => {
    setTouchedFields((prev) => ({ ...prev, [field]: true }));
  };

  // Toggle password visibility
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // Check if form is valid
  const isFormValid =
    !nameError && !emailError && !passwordError && name && email && password;

  // Handle form submission
  const handleSignup = async () => {
    // Mark all fields as touched to show any validation errors
    setTouchedFields({
      name: true,
      email: true,
      password: true,
    });

    // Validate all fields
    const nameValidation = validateName(name);
    const emailValidation = validateEmail(email);
    const passwordValidation = validatePassword(password);

    setNameError(nameValidation);
    setEmailError(emailValidation);
    setPasswordError(passwordValidation);

    // If any validation errors, don't submit
    if (nameValidation || emailValidation || passwordValidation) {
      return;
    }

    try {
      setLoading(true);
      setFormError('');

      const payload = {
        firstName: name.split(' ')[0],
        lastName: name.split(' ').slice(1).join(' '),
        email,
        password,
      };

      let resp = await signup(payload);

      if (resp.error) {
        setFormError(resp.error);
        return;
      }

      localStorage.setItem('email', email);
      navigate('/auth/verifyAccount');
    } catch (error) {
      console.error(error);
      setFormError(error?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-md p-5 min-w-[40%] text-left">
      <div className="flex text-white flex-col gap-y-8">
        {/* Header section with improved styling */}
        <div className="text-center mb-2">
          <h2 className="text-3xl font-bold mb-2 text-white">
            Create Your{' '}
            <span className="text-whatsapp-primaryGreen">Account</span>
          </h2>
          <p className="text-base text-gray-400">
            Already have an account?{' '}
            <Link
              to="/auth/login"
              className="text-whatsapp-primaryGreen hover:text-emerald-400 transition-colors duration-300 font-medium"
            >
              Log in
            </Link>
          </p>
        </div>

        {/* Form section with improved styling and contrast */}
        <div className="bg-[#0c1317] rounded-xl p-7 shadow-xl border border-gray-800 relative">
          {/* Subtle decorative element */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-whatsapp-primaryGreen/5 rounded-bl-full -z-10"></div>
          <div className="absolute bottom-0 left-0 w-16 h-16 bg-whatsapp-primaryGreen/5 rounded-tr-full -z-10"></div>

          {/* General form error message */}
          {/* {formError && (
            <div className="mb-6 p-4 bg-red-900/20 border-l-4 border-red-500 rounded-r-md text-red-200 text-sm flex items-start">
              <div className="bg-red-500/20 p-1 rounded-full mr-3 mt-0.5">
                <AlertCircle className="h-4 w-4" />
              </div>
              <span>{formError}</span>
            </div>
          )} */}

          <div className="space-y-5">
            {/* Name input with validation */}
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-gray-300 mb-1.5 flex justify-between"
              >
                <span>Full Name</span>
                {touchedFields.name && !nameError && name && (
                  <span className="text-green-500 flex items-center text-xs">
                    <CheckCircle className="h-3 w-3 mr-1" /> Valid
                  </span>
                )}
              </label>
              <div className="relative group">
                <FlexibleInput
                  id="name"
                  placeholder="Enter your full name"
                  icon={UserRound}
                  iconClass={`transition-colors duration-300 ${
                    touchedFields.name && nameError
                      ? 'text-red-500'
                      : touchedFields.name && !nameError && name
                      ? 'text-green-500'
                      : 'text-whatsapp-primaryGreen group-hover:text-emerald-400'
                  }`}
                  className={`p-3.5 outline-none border text-white text-[16px] bg-[#1a2329] rounded-lg w-full transition-all duration-300 ${
                    touchedFields.name && nameError
                      ? 'border-red-500 focus:border-red-500'
                      : touchedFields.name && !nameError && name
                      ? 'border-green-500 focus:border-green-500'
                      : 'border-gray-700 focus:border-whatsapp-primaryGreen hover:border-gray-600'
                  }`}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onBlur={() => handleBlur('name')}
                />
                <div
                  className={`absolute inset-0 border rounded-lg opacity-0 scale-105 pointer-events-none transition-all duration-300 group-hover:opacity-10 group-hover:scale-100 ${
                    touchedFields.name && nameError
                      ? 'border-red-500'
                      : touchedFields.name && !nameError && name
                      ? 'border-green-500'
                      : 'border-whatsapp-primaryGreen/50'
                  }`}
                ></div>
              </div>
              {touchedFields.name && nameError && (
                <div className="text-red-500 text-xs mt-1.5 flex items-start">
                  <AlertCircle className="h-3 w-3 mr-1 mt-0.5 flex-shrink-0" />
                  <span>{nameError}</span>
                </div>
              )}
            </div>

            {/* Email input with validation */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-300 mb-1.5 flex justify-between"
              >
                <span>Email Address</span>
                {touchedFields.email && !emailError && email && (
                  <span className="text-green-500 flex items-center text-xs">
                    <CheckCircle className="h-3 w-3 mr-1" /> Valid
                  </span>
                )}
              </label>
              <div className="relative group">
                <FlexibleInput
                  id="email"
                  placeholder="Enter your email"
                  type="email"
                  icon={Mail}
                  iconClass={`transition-colors duration-300 ${
                    touchedFields.email && emailError
                      ? 'text-red-500'
                      : touchedFields.email && !emailError && email
                      ? 'text-green-500'
                      : 'text-whatsapp-primaryGreen group-hover:text-emerald-400'
                  }`}
                  className={`p-3.5 outline-none border text-white text-[16px] bg-[#1a2329] rounded-lg w-full transition-all duration-300 ${
                    touchedFields.email && emailError
                      ? 'border-red-500 focus:border-red-500'
                      : touchedFields.email && !emailError && email
                      ? 'border-green-500 focus:border-green-500'
                      : 'border-gray-700 focus:border-whatsapp-primaryGreen hover:border-gray-600'
                  }`}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => handleBlur('email')}
                />
                <div
                  className={`absolute inset-0 border rounded-lg opacity-0 scale-105 pointer-events-none transition-all duration-300 group-hover:opacity-10 group-hover:scale-100 ${
                    touchedFields.email && emailError
                      ? 'border-red-500'
                      : touchedFields.email && !emailError && email
                      ? 'border-green-500'
                      : 'border-whatsapp-primaryGreen/50'
                  }`}
                ></div>
              </div>
              {touchedFields.email && emailError && (
                <div className="text-red-500 text-xs mt-1.5 flex items-start">
                  <AlertCircle className="h-3 w-3 mr-1 mt-0.5 flex-shrink-0" />
                  <span>{emailError}</span>
                </div>
              )}
            </div>

            {/* Password input with validation and eye icon */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-300 mb-1.5 flex justify-between"
              >
                <span>Password</span>
                {touchedFields.password && !passwordError && password && (
                  <span className="text-green-500 flex items-center text-xs">
                    <CheckCircle className="h-3 w-3 mr-1" /> Valid
                  </span>
                )}
              </label>
              <div className="relative group">
                <FlexibleInput
                  id="password"
                  placeholder="Create a password"
                  type={showPassword ? 'text' : 'password'}
                  icon={Lock}
                  iconClass={`transition-colors duration-300 ${
                    touchedFields.password && passwordError
                      ? 'text-red-500'
                      : touchedFields.password && !passwordError && password
                      ? 'text-green-500'
                      : 'text-whatsapp-primaryGreen group-hover:text-emerald-400'
                  }`}
                  className={`p-3.5 outline-none border text-white text-[16px] bg-[#1a2329] rounded-lg w-full transition-all duration-300 ${
                    touchedFields.password && passwordError
                      ? 'border-red-500 focus:border-red-500'
                      : touchedFields.password && !passwordError && password
                      ? 'border-green-500 focus:border-green-500'
                      : 'border-gray-700 focus:border-whatsapp-primaryGreen hover:border-gray-600'
                  }`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => handleBlur('password')}
                />
                <button
                  type="button"
                  onClick={togglePasswordVisibility}
                  className="absolute right-3.5 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-whatsapp-primaryGreen transition-colors duration-200 focus:outline-none"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
                <div
                  className={`absolute inset-0 border rounded-lg opacity-0 scale-105 pointer-events-none transition-all duration-300 group-hover:opacity-10 group-hover:scale-100 ${
                    touchedFields.password && passwordError
                      ? 'border-red-500'
                      : touchedFields.password && !passwordError && password
                      ? 'border-green-500'
                      : 'border-whatsapp-primaryGreen/50'
                  }`}
                ></div>
              </div>
              {touchedFields.password && passwordError ? (
                <div className="text-red-500 text-xs mt-1.5 flex items-start">
                  <AlertCircle className="h-3 w-3 mr-1 mt-0.5 flex-shrink-0" />
                  <span>{passwordError}</span>
                </div>
              ) : (
                <div className="mt-1.5 text-xs text-gray-500">
                  Password must be at least 6 characters with one uppercase
                  letter and one special character
                </div>
              )}
            </div>

            {/* Password strength indicator (optional) */}
            {password && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-400">Password strength</span>
                  <span
                    className={
                      !passwordError
                        ? 'text-green-500'
                        : password.length >= 6
                        ? 'text-yellow-500'
                        : 'text-red-500'
                    }
                  >
                    {!passwordError
                      ? 'Strong'
                      : password.length >= 6
                      ? 'Medium'
                      : 'Weak'}
                  </span>
                </div>
                <div className="h-1 w-full bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      !passwordError
                        ? 'bg-green-500 w-full'
                        : password.length >= 6
                        ? 'bg-yellow-500 w-2/3'
                        : 'bg-red-500 w-1/3'
                    }`}
                  ></div>
                </div>
              </div>
            )}

            {/* Register button */}
            <div className="pt-3">
              <Button
                loading={loading}
                text="Create Account"
                icon={ArrowRight}
                disabled={!isFormValid}
                buttonClasses="w-full py-4 text-[16px] font-medium rounded-lg"
                onClick={handleSignup}
              />
            </div>
          </div>

          {/* Divider with text */}
          <div className="relative flex items-center mt-8 mb-4">
            <div className="flex-grow border-t border-gray-800"></div>
            <span className="flex-shrink mx-3 text-gray-500 text-xs">
              SECURE REGISTRATION
            </span>
            <div className="flex-grow border-t border-gray-800"></div>
          </div>

          {/* Security note */}
          <div className="text-center text-xs text-gray-500">
            <p>Your information is encrypted and securely stored</p>
          </div>
        </div>

        {/* Terms text */}
        {/* <p className="text-center text-xs text-gray-600 mt-2">
          By creating an account, you agree to our{' '}
          <a href="#" className="text-whatsapp-primaryGreen hover:underline">
            Terms of Service
          </a>{' '}
          and{' '}
          <a href="#" className="text-whatsapp-primaryGreen hover:underline">
            Privacy Policy
          </a>
        </p> */}
      </div>
    </div>
  );
};

Register.propTypes = {};

export { Register };
