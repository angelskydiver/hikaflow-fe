// import { Lock, Mail } from 'lucide-react';
// import React, { useState } from 'react';
// import { Link, useNavigate } from 'react-router-dom';
// import Button from '../../components/Button/Button';
// import FlexibleInput from '../../components/Input/Input';
// import { useAuthStore } from '../../store/auth';

// const Login = (props) => {
//   let { login, verificationCode } = useAuthStore();

//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [loading, setLoading] = useState(false);

//   let navigate = useNavigate();

//   let handleLogin = async () => {
//     try {
//       let payload = {
//         email,
//         password,
//       };
//       setLoading(true);
//       let { account, isInvited } = await login(payload);
//       if (!account.verified) {
//         localStorage.setItem('email', email);
//         verificationCode({ email });
//         navigate('/auth/verifyAccount');
//       } else if (!account.gitConnected && !isInvited.isInvited) {
//         navigate('/connect/gitRepository');
//       } else if (
//         !account.gitConnected &&
//         isInvited.isInvited &&
//         isInvited.isInvited.status === 'pending'
//       ) {
//         navigate(`/organization/invitation/${isInvited.organizationId}`);
//       } else {
//         navigate('/');
//       }
//       setLoading(false);
//     } catch (error) {
//       console.log(error);
//       setLoading(false);
//     }
//   };
//   return (
//     <div className="rounded-md p-5 min-w-[40%] text-left">
//       <div className="flex text-white flex-col gap-y-10">
//         <div className="text-[18px] font-light mb-6">
//           <div className="text-[32px] font-semibold">Welcome Back</div>
//           Don't have an account?{' '}
//           <Link
//             to="/auth/signup"
//             className="text-whatsapp-primaryGreen hover:underline cursor-pointer"
//           >
//             Register Now
//           </Link>
//         </div>
//         <div className="h-[240px] flex flex-col gap-y-5">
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

//           <Link
//             to="/auth/forgetPassword"
//             className="flex justify-end text-whatsapp-primaryGreen text-[16px] font-light cursor-pointer hover:underline"
//           >
//             Forget Password?
//           </Link>
//         </div>
//         <div className="flex gap-x-3">
//           {console.log(
//             '!email.length || !password.length:' + email.length,
//             password.length
//           )}
//           <Button
//             loading={loading}
//             text={'Login'}
//             disabled={!email.length || !password.length}
//             buttonClasses={
//               'text-[16px] w-full p-2 py-3 font-semibold rounded-lg'
//             }
//             onClick={handleLogin}
//           />
//         </div>
//       </div>
//     </div>
//   );
// };

// Login.propTypes = {};

// export { Login };
'use client';

import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../components/Button/Button';
import FlexibleInput from '../../components/Input/Input';
import { useAuthStore } from '../../store/auth';

const Login = () => {
  const { login, verificationCode } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const navigate = useNavigate();

  // Clear any error when inputs change
  useEffect(() => {
    if (formError) setFormError('');
  }, [email, password]);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleLogin = async () => {
    if (!isFormValid) return;

    try {
      const payload = { email, password };
      setLoading(true);

      const { account, isInvited } = await login(payload);

      if (!account.verified) {
        localStorage.setItem('email', email);
        verificationCode({ email });
        navigate('/auth/verifyAccount');
      } else if (!account.gitConnected && !isInvited.isInvited) {
        navigate('/connect/gitRepository');
      } else if (
        !account.gitConnected &&
        isInvited.isInvited &&
        isInvited.isInvited.status === 'pending'
      ) {
        navigate(`/organization/invitation/${isInvited.organizationId}`);
      } else {
        navigate('/');
      }
    } catch (error) {
      console.error(error);
      setFormError('Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = email.length > 0 && password.length > 0;

  return (
    <div className="rounded-md p-5 min-w-[40%] text-left">
      <div className="flex text-white flex-col gap-y-8">
        {/* Logo (optional) */}
        {/* <div className="flex justify-center mb-2">
          <div className="h-14 w-14 bg-gradient-to-br from-whatsapp-primaryGreen to-emerald-600 rounded-xl flex items-center justify-center shadow-lg relative">
            <Mail className="h-7 w-7 text-white" />
            <div className="absolute -inset-0.5 bg-gradient-to-br from-whatsapp-primaryGreen to-emerald-600 rounded-xl blur-sm opacity-50"></div>
          </div>
        </div> */}

        {/* Header section with improved styling */}
        <div className="text-center mb-2">
          <h2 className="text-3xl font-bold mb-2 text-white">
            Welcome <span className="text-whatsapp-primaryGreen">Back</span>
          </h2>
          <p className="text-base text-gray-400">
            Don't have an account?{' '}
            <Link
              to="/auth/signup"
              className="text-whatsapp-primaryGreen hover:text-emerald-400 transition-colors duration-300 font-medium"
            >
              Register Now
            </Link>
          </p>
        </div>

        {/* Form section with improved styling and contrast */}
        <div className="bg-[#0c1317] rounded-xl p-7 shadow-xl border border-gray-800 relative">
          {/* Subtle decorative element */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-whatsapp-primaryGreen/5 rounded-bl-full -z-10"></div>
          <div className="absolute bottom-0 left-0 w-16 h-16 bg-whatsapp-primaryGreen/5 rounded-tr-full -z-10"></div>

          {/* Error message */}
          {/* {formError && (
            <div className="mb-6 p-4 bg-red-900/20 border-l-4 border-red-500 rounded-r-md text-red-200 text-sm flex items-start">
              <div className="bg-red-500/20 p-1 rounded-full mr-3 mt-0.5">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <span>{formError}</span>
            </div>
          )} */}

          <div className="space-y-5">
            {/* Email input */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-300 mb-1.5"
              >
                Email Address
              </label>
              <div className="relative group">
                <FlexibleInput
                  id="email"
                  placeholder="Enter your email"
                  type="email"
                  icon={Mail}
                  iconClass="text-whatsapp-primaryGreen group-hover:text-emerald-400 transition-colors duration-300"
                  className="p-3.5 outline-none border border-gray-700 text-white text-[16px] bg-[#1a2329] rounded-lg w-full transition-all duration-300 focus:border-whatsapp-primaryGreen hover:border-gray-600"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <div className="absolute inset-0 border border-whatsapp-primaryGreen/50 rounded-lg opacity-0 scale-105 pointer-events-none transition-all duration-300 group-hover:opacity-10 group-hover:scale-100"></div>
              </div>
            </div>

            {/* Password input with eye icon */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-300"
                >
                  Password
                </label>
                <Link
                  to="/auth/forgetPassword"
                  className="text-sm text-whatsapp-primaryGreen hover:text-emerald-400 transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative group">
                <FlexibleInput
                  id="password"
                  placeholder="Enter your password"
                  type={showPassword ? 'text' : 'password'}
                  icon={Lock}
                  iconClass="text-whatsapp-primaryGreen group-hover:text-emerald-400 transition-colors duration-300"
                  className="p-3.5 outline-none border border-gray-700 text-white text-[16px] bg-[#1a2329] rounded-lg w-full transition-all duration-300 focus:border-whatsapp-primaryGreen hover:border-gray-600"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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
                <div className="absolute inset-0 border border-whatsapp-primaryGreen/50 rounded-lg opacity-0 scale-105 pointer-events-none transition-all duration-300 group-hover:opacity-10 group-hover:scale-100"></div>
              </div>
            </div>

            {/* Login button */}
            <div className="pt-3">
              <Button
                loading={loading}
                text="Sign In"
                icon={ArrowRight}
                disabled={!isFormValid}
                buttonClasses="w-full py-4 text-[16px] font-medium rounded-lg"
                onClick={handleLogin}
              />
            </div>
          </div>

          {/* Divider with text */}
          <div className="relative flex items-center mt-8 mb-4">
            <div className="flex-grow border-t border-gray-800"></div>
            <span className="flex-shrink mx-3 text-gray-500 text-xs">
              SECURE LOGIN
            </span>
            <div className="flex-grow border-t border-gray-800"></div>
          </div>

          {/* Security note */}
          <div className="text-center text-xs text-gray-500">
            <p>Your connection to this site is encrypted for added security</p>
          </div>
        </div>

        {/* Terms text */}
        {/* <p className="text-center text-xs text-gray-600 mt-2">
          By signing in, you agree to our{' '}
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

Login.propTypes = {};

export { Login };
