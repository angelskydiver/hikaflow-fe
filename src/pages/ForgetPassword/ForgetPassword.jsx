// import { Lock, Mail } from 'lucide-react';
// import React, { useState } from 'react';
// import OTPInput from 'react-otp-input';
// import { Link, useNavigate } from 'react-router-dom';
// import Button from '../../components/Button/Button';
// import FlexibleInput from '../../components/Input/Input';
// import { useAuthStore } from '../../store/auth';

// const ForgetPassword = (props) => {
//   let { verificationCode, updatePassword } = useAuthStore();

//   const navigate = useNavigate();

//   const [email, setEmail] = useState('');
//   const [newPassword, setNewPassword] = useState('');
//   const [code, setCode] = useState('');
//   const [emailVIew, setEmailView] = useState(true);
//   const [loading, setLoading] = useState(false);

//   const handleSubmitEvent = async () => {
//     setLoading(true);
//     if (emailVIew) {
//       await verificationCode({ email: email });
//       setEmailView((prev) => !prev);
//     } else {
//       await updatePassword({ email, newPassword, code });
//       navigate('/auth/login');
//     }
//     setLoading(false);
//   };

//   return (
//     <div className="rounded-md p-5 min-w-[40%] text-left">
//       <div className="flex text-white flex-col gap-y-10">
//         <div className="text-[18px] font-light mb-6">
//           <div className="text-[32px] font-semibold">Reset your password</div>
//           Remember your password?{' '}
//           <Link
//             to={'/auth/login'}
//             className="text-whatsapp-primaryGreen hover:underline cursor-pointer"
//           >
//             Login Now
//           </Link>
//         </div>
//         <div className=" flex flex-col gap-y-1">
//           <>
//             {emailVIew ? (
//               <FlexibleInput
//                 placeholder="Email"
//                 type="email"
//                 icon={Mail}
//                 iconClass="text-whatsapp-primaryGreen"
//                 className={
//                   ' p-2 py-4  outline-none text-secondary border-none active:outline-none text-left text-[16px] text-white'
//                 }
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//               />
//             ) : (
//               <>
//                 <OTPInput
//                   className={``}
//                   inputStyle={{
//                     background: '#202C33',
//                     border: '0px solid white',
//                     borderRadius: '10px',
//                     width: '100%',
//                     height: '90px',
//                     margin: '10px',
//                     fontSize: '32px',
//                     fontWeight: '500',
//                     backgroundColor: '#202C33',
//                     outline: 'none',
//                   }}
//                   value={code}
//                   onChange={setCode}
//                   numInputs={4}
//                   renderInput={(props) => <input {...props} />}
//                 />

//                 <FlexibleInput
//                   placeholder="New Password"
//                   type="password"
//                   icon={Lock}
//                   iconClass="text-whatsapp-primaryGreen"
//                   className={
//                     ' p-2 py-4  outline-none text-secondary border-none active:outline-none text-left text-[16px] text-white'
//                   }
//                   value={newPassword}
//                   onChange={(e) => setNewPassword(e.target.value)}
//                 />
//               </>
//             )}
//           </>
//         </div>
//         <div className="flex gap-x-3">
//           <Button
//             onClick={handleSubmitEvent}
//             loading={loading}
//             disabled={
//               emailVIew
//                 ? !email.length
//                 : !newPassword.length || code.length !== 4
//             }
//             text={'Submit'}
//             buttonClasses={
//               'text-[16px] w-full p-2 py-3 font-semibold rounded-lg'
//             }
//           />
//         </div>
//       </div>
//     </div>
//   );
// };

// ForgetPassword.propTypes = {};

// export { ForgetPassword };

'use client';

import {
  AlertCircle,
  ArrowRight,
  CheckCircle,
  Eye,
  EyeOff,
  Lock,
  Mail,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import OTPInput from 'react-otp-input';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../components/Button/Button';
import FlexibleInput from '../../components/Input/Input';
import { useAuthStore } from '../../store/auth';

const ForgetPassword = () => {
  const { verificationCode, updatePassword } = useAuthStore();
  const navigate = useNavigate();

  // Form states
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [code, setCode] = useState('');
  const [emailView, setEmailView] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Validation states
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');
  const [codeError, setCodeError] = useState('');
  const [touchedFields, setTouchedFields] = useState({
    email: false,
    password: false,
    confirmPassword: false,
    code: false,
  });

  // Clear errors when inputs change
  useEffect(() => {
    if (error) setError('');
    if (success) setSuccess('');
  }, [email, newPassword, confirmPassword, code]);

  // Validate email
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

  // Validate password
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

  // Validate confirm password
  const validateConfirmPassword = (value) => {
    if (!value) {
      return 'Please confirm your password';
    }
    if (value !== newPassword) {
      return 'Passwords do not match';
    }
    return '';
  };

  // Validate code
  const validateCode = (value) => {
    if (value.length !== 4) {
      return 'Please enter the 4-digit verification code';
    }
    return '';
  };

  // Handle field blur
  const handleBlur = (field) => {
    setTouchedFields((prev) => ({ ...prev, [field]: true }));

    // Validate on blur
    if (field === 'email') {
      setEmailError(validateEmail(email));
    } else if (field === 'password') {
      setPasswordError(validatePassword(newPassword));
    } else if (field === 'confirmPassword') {
      setConfirmPasswordError(validateConfirmPassword(confirmPassword));
    } else if (field === 'code') {
      setCodeError(validateCode(code));
    }
  };

  // Toggle password visibility
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // Toggle confirm password visibility
  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  // Check if form is valid
  const isEmailFormValid = email && !emailError;
  const isResetFormValid =
    code.length === 4 &&
    newPassword &&
    confirmPassword &&
    !passwordError &&
    !confirmPasswordError;

  // Handle form submission
  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');

      if (emailView) {
        // Validate email
        const emailValidation = validateEmail(email);
        setEmailError(emailValidation);
        setTouchedFields((prev) => ({ ...prev, email: true }));

        if (emailValidation) {
          setLoading(false);
          return;
        }

        // Send verification code
        await verificationCode({ email });
        setSuccess('Verification code sent! Please check your email.');

        // Switch to reset password view after a short delay
        setTimeout(() => {
          setEmailView(false);
          setSuccess('');
        }, 1500);
      } else {
        // Validate all fields
        const codeValidation = validateCode(code);
        const passwordValidation = validatePassword(newPassword);
        const confirmPasswordValidation =
          validateConfirmPassword(confirmPassword);

        setCodeError(codeValidation);
        setPasswordError(passwordValidation);
        setConfirmPasswordError(confirmPasswordValidation);

        setTouchedFields({
          email: true,
          password: true,
          confirmPassword: true,
          code: true,
        });

        if (codeValidation || passwordValidation || confirmPasswordValidation) {
          setLoading(false);
          return;
        }

        // Update password
        await updatePassword({ email, newPassword, code });
        setSuccess('Password reset successful! Redirecting to login...');

        // Redirect to login after a short delay
        setTimeout(() => {
          navigate('/auth/login');
        }, 1500);
      }
    } catch (error) {
      console.error(error);
      setError(error?.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-md p-5 min-w-[40%] text-left">
      <div className="flex text-white flex-col gap-y-8">
        {/* Logo and header */}
        {/* <div className="flex justify-center mb-2">
          <div className="h-14 w-14 bg-gradient-to-br from-whatsapp-primaryGreen to-emerald-600 rounded-xl flex items-center justify-center shadow-lg relative">
            <KeyRound className="h-7 w-7 text-white" />
            <div className="absolute -inset-0.5 bg-gradient-to-br from-whatsapp-primaryGreen to-emerald-600 rounded-xl blur-sm opacity-50"></div>
          </div>
        </div> */}

        {/* Header section */}
        <div className="text-center mb-2">
          <h2 className="text-3xl font-bold mb-2 text-white">
            Reset Your{' '}
            <span className="text-whatsapp-primaryGreen">Password</span>
          </h2>
          <p className="text-base text-gray-400">
            Remember your password?{' '}
            <Link
              to="/auth/login"
              className="text-whatsapp-primaryGreen hover:text-emerald-400 transition-colors duration-300 font-medium"
            >
              Log in
            </Link>
          </p>
        </div>

        {/* Form section */}
        <div className="bg-[#0c1317] rounded-xl p-7 shadow-xl border border-gray-800 relative">
          {/* Subtle decorative element */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-whatsapp-primaryGreen/5 rounded-bl-full -z-10"></div>
          <div className="absolute bottom-0 left-0 w-16 h-16 bg-whatsapp-primaryGreen/5 rounded-tr-full -z-10"></div>

          {/* Error message */}
          {error && (
            <div className="mb-6 p-4 bg-red-900/20 border-l-4 border-red-500 rounded-r-md text-red-200 text-sm flex items-start">
              <div className="bg-red-500/20 p-1 rounded-full mr-3 mt-0.5">
                <AlertCircle className="h-4 w-4" />
              </div>
              <span>{error}</span>
            </div>
          )}

          {/* Success message */}
          {success && (
            <div className="mb-6 p-4 bg-green-900/20 border-l-4 border-green-500 rounded-r-md text-green-200 text-sm flex items-start">
              <div className="bg-green-500/20 p-1 rounded-full mr-3 mt-0.5">
                <CheckCircle className="h-4 w-4" />
              </div>
              <span>{success}</span>
            </div>
          )}

          <div className="space-y-5">
            {emailView ? (
              /* Email input view */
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
            ) : (
              /* Reset password view */
              <>
                {/* Verification code input */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3">
                    Enter Verification Code
                  </label>
                  <div className="flex justify-center mb-2">
                    <OTPInput
                      value={code}
                      inputStyle={{
                        background: '#1a2329',
                        border: '0px solid #22c55e',
                        borderRadius: '10px',
                        width: '100%',
                        height: '70px',
                        margin: '10px',
                        fontSize: '32px',
                        fontWeight: '500',
                        backgroundColor: '#1a2329',
                        outline: '#22c55e',
                      }}
                      onChange={setCode}
                      numInputs={4}
                      renderSeparator={<span className="w-4"></span>}
                      renderInput={(props) => (
                        <input
                          {...props}
                          className={`w-14 h-14 md:w-16 md:h-16 text-center text-xl font-bold bg-[#1a2329] border rounded-lg focus:outline-none text-white transition-colors ${
                            touchedFields.code && codeError
                              ? 'border-red-500 focus:border-red-500'
                              : touchedFields.code && code.length === 4
                              ? 'border-green-500 focus:border-green-500'
                              : 'border-gray-700 focus:border-whatsapp-primaryGreen'
                          }`}
                          onBlur={() => handleBlur('code')}
                        />
                      )}
                    />
                  </div>
                  {touchedFields.code && codeError && (
                    <div className="text-red-500 text-xs mt-1 mb-3 flex items-start justify-center">
                      <AlertCircle className="h-3 w-3 mr-1 mt-0.5 flex-shrink-0" />
                      <span>{codeError}</span>
                    </div>
                  )}
                </div>

                {/* New password input */}
                <div>
                  <label
                    htmlFor="password"
                    className="block text-sm font-medium text-gray-300 mb-1.5 flex justify-between"
                  >
                    <span>New Password</span>
                    {touchedFields.password &&
                      !passwordError &&
                      newPassword && (
                        <span className="text-green-500 flex items-center text-xs">
                          <CheckCircle className="h-3 w-3 mr-1" /> Valid
                        </span>
                      )}
                  </label>
                  <div className="relative group">
                    <FlexibleInput
                      id="password"
                      placeholder="Create a new password"
                      type={showPassword ? 'text' : 'password'}
                      icon={Lock}
                      iconClass={`transition-colors duration-300 ${
                        touchedFields.password && passwordError
                          ? 'text-red-500'
                          : touchedFields.password &&
                            !passwordError &&
                            newPassword
                          ? 'text-green-500'
                          : 'text-whatsapp-primaryGreen group-hover:text-emerald-400'
                      }`}
                      className={`p-3.5 outline-none border text-white text-[16px] bg-[#1a2329] rounded-lg w-full transition-all duration-300 ${
                        touchedFields.password && passwordError
                          ? 'border-red-500 focus:border-red-500'
                          : touchedFields.password &&
                            !passwordError &&
                            newPassword
                          ? 'border-green-500 focus:border-green-500'
                          : 'border-gray-700 focus:border-whatsapp-primaryGreen hover:border-gray-600'
                      }`}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      onBlur={() => handleBlur('password')}
                    />
                    <button
                      type="button"
                      onClick={togglePasswordVisibility}
                      className="absolute right-3.5 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-whatsapp-primaryGreen transition-colors duration-200 focus:outline-none"
                      aria-label={
                        showPassword ? 'Hide password' : 'Show password'
                      }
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
                          : touchedFields.password &&
                            !passwordError &&
                            newPassword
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

                {/* Confirm password input */}
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="block text-sm font-medium text-gray-300 mb-1.5 flex justify-between"
                  >
                    <span>Confirm Password</span>
                    {touchedFields.confirmPassword &&
                      !confirmPasswordError &&
                      confirmPassword && (
                        <span className="text-green-500 flex items-center text-xs">
                          <CheckCircle className="h-3 w-3 mr-1" /> Valid
                        </span>
                      )}
                  </label>
                  <div className="relative group">
                    <FlexibleInput
                      id="confirmPassword"
                      placeholder="Confirm your password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      icon={Lock}
                      iconClass={`transition-colors duration-300 ${
                        touchedFields.confirmPassword && confirmPasswordError
                          ? 'text-red-500'
                          : touchedFields.confirmPassword &&
                            !confirmPasswordError &&
                            confirmPassword
                          ? 'text-green-500'
                          : 'text-whatsapp-primaryGreen group-hover:text-emerald-400'
                      }`}
                      className={`p-3.5 outline-none border text-white text-[16px] bg-[#1a2329] rounded-lg w-full transition-all duration-300 ${
                        touchedFields.confirmPassword && confirmPasswordError
                          ? 'border-red-500 focus:border-red-500'
                          : touchedFields.confirmPassword &&
                            !confirmPasswordError &&
                            confirmPassword
                          ? 'border-green-500 focus:border-green-500'
                          : 'border-gray-700 focus:border-whatsapp-primaryGreen hover:border-gray-600'
                      }`}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      onBlur={() => handleBlur('confirmPassword')}
                    />
                    <button
                      type="button"
                      onClick={toggleConfirmPasswordVisibility}
                      className="absolute right-3.5 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-whatsapp-primaryGreen transition-colors duration-200 focus:outline-none"
                      aria-label={
                        showConfirmPassword ? 'Hide password' : 'Show password'
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                    <div
                      className={`absolute inset-0 border rounded-lg opacity-0 scale-105 pointer-events-none transition-all duration-300 group-hover:opacity-10 group-hover:scale-100 ${
                        touchedFields.confirmPassword && confirmPasswordError
                          ? 'border-red-500'
                          : touchedFields.confirmPassword &&
                            !confirmPasswordError &&
                            confirmPassword
                          ? 'border-green-500'
                          : 'border-whatsapp-primaryGreen/50'
                      }`}
                    ></div>
                  </div>
                  {touchedFields.confirmPassword && confirmPasswordError && (
                    <div className="text-red-500 text-xs mt-1.5 flex items-start">
                      <AlertCircle className="h-3 w-3 mr-1 mt-0.5 flex-shrink-0" />
                      <span>{confirmPasswordError}</span>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Submit button */}
            <div className="pt-3">
              <Button
                loading={loading}
                text={emailView ? 'Send Verification Code' : 'Reset Password'}
                icon={ArrowRight}
                disabled={emailView ? !isEmailFormValid : !isResetFormValid}
                buttonClasses="w-full py-4 text-[16px] font-medium rounded-lg"
                onClick={handleSubmit}
              />
            </div>
          </div>

          {/* Divider with text */}
          <div className="relative flex items-center mt-8 mb-4">
            <div className="flex-grow border-t border-gray-800"></div>
            <span className="flex-shrink mx-3 text-gray-500 text-xs">
              SECURE PASSWORD RESET
            </span>
            <div className="flex-grow border-t border-gray-800"></div>
          </div>

          {/* Security note */}
          <div className="text-center text-xs text-gray-500">
            <p>Your connection to this site is encrypted for added security</p>
          </div>
        </div>

        {/* Footer note */}
        <p className="text-center text-xs text-gray-600 mt-2">
          Having trouble? Please contact{' '}
          <a
            href="mailto:team@.hikaflow.com"
            className="text-whatsapp-primaryGreen hover:underline"
          >
            team@.hikaflow.com
          </a>
        </p>
      </div>
    </div>
  );
};

ForgetPassword.propTypes = {};

export { ForgetPassword };
