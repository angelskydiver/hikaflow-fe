// import React, { useEffect, useState } from 'react';
// import OTPInput from 'react-otp-input';
// import { useNavigate } from 'react-router-dom';
// import Button from '../../components/Button/Button';
// import { useAuthStore } from '../../store/auth';

// const VerifyAccount = (props) => {
//   let { verifyAccount, verificationCode } = useAuthStore();

//   const [code, setCode] = useState('');
//   const [email, setEmail] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [disabledResetButton, setDisabledResetButton] = useState(true);

//   useEffect(() => {
//     let email = localStorage.getItem('email');
//     if (!email) {
//       navigate('/auth/login');
//     }
//     setEmail(email);
//   }, []);

//   useEffect(() => {
//     // sendCode()
//     setTimeout(() => {
//       setDisabledResetButton(false);
//     }, 60000);
//   }, []);

//   let navigate = useNavigate();

//   let handleVerifyAccount = async () => {
//     try {
//       setLoading(true);
//       let { success, isInvited } = await verifyAccount({ code, email: email });

//       setLoading(false);
//       if (!success) return;
//       if (isInvited.isInvited && isInvited.isInvited.status === 'pending') {
//         navigate(`/organization/invitation/${isInvited.organizationId}`);
//       } else {
//         navigate('/connect/gitRepository');
//       }
//     } catch (error) {
//       console.log(error);
//       throw error;
//     }
//   };

//   let handleVerificationCode = async () => {
//     try {
//       await verificationCode({ email: email });
//     } catch (error) {
//       console.log(error);
//     }
//   };

//   return (
//     <div className={`text-white flex flex-col`}>
//       <div className="mb-[60px]">
//         <div className="text-[34px] font-medium leading-[54px] text-white">
//           Verify Your Email
//         </div>
//         <div className="font-normal text-[18px] leading-[26px] text-white">
//           A verification code has been sent to your email. Please check your
//           inbox, and don’t forget to look in your{' '}
//           <span className="text-whatsapp-primaryGreen">spam folder</span> if you
//           don’t see it.
//         </div>
//       </div>
//       {/* max-w-[325px] */}
//       <div className="flex-grow mb-10  mx-auto">
//         <OTPInput
//           className={``}
//           inputStyle={{
//             background: '#202C33',
//             border: '0px solid white',
//             borderRadius: '10px',
//             width: '100%',
//             height: '90px',
//             margin: '10px',
//             fontSize: '32px',
//             fontWeight: '500',
//             backgroundColor: '#202C33',
//             outline: 'none',
//           }}
//           value={code}
//           onChange={setCode}
//           numInputs={4}
//           renderInput={(props) => <input {...props} />}
//         />
//       </div>
//       <div className="">
//         <Button
//           disabled={code.length !== 4}
//           onClick={handleVerifyAccount}
//           loading={loading}
//           //   fullWidth={true}
//           //   isDisabled={loading}
//           //   isActive={code.length === 4}
//           text={'Verify'}
//           buttonClasses={'text-[18px] font-medium px-7 py-3 w-full'}
//         />
//       </div>
//       <div className="mt-3">
//         <Button
//           buttonClasses={`text-[18px] font-medium px-7 py-3 w-full`}
//           onClick={handleVerificationCode}
//           disabled={disabledResetButton}
//           text={'Resend Code'}
//           // classes={`text-[18px] font-medium px-7 py-3 ${
//           //   !disabledResetButton ? "bg-[#2A1C50]" : ""
//           // }`}
//         />
//       </div>
//     </div>
//   );
// };

// VerifyAccount.propTypes = {};

// export { VerifyAccount };

'use client';

import { CheckCircle, RefreshCw, Timer } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import OTPInput from 'react-otp-input';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/Button/Button';
import { useAuthStore } from '../../store/auth';

const VerifyAccount = () => {
  const { verifyAccount, verificationCode } = useAuthStore();

  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const navigate = useNavigate();

  // Get email from localStorage and redirect if not found
  useEffect(() => {
    const storedEmail = localStorage.getItem('email');
    if (!storedEmail) {
      navigate('/auth/login');
    }
    setEmail(storedEmail);
  }, [navigate]);

  // Countdown timer for resend button
  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  // Format countdown time as MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs
      .toString()
      .padStart(2, '0')}`;
  };

  // Handle verification
  const handleVerifyAccount = async () => {
    if (code.length !== 4) return;

    try {
      setLoading(true);
      setError('');

      const { success, isInvited } = await verifyAccount({ code, email });

      if (!success) {
        setError('Invalid verification code. Please try again.');
        setLoading(false);
        return;
      }

      setSuccess('Email verified successfully! Redirecting...');

      // Short delay before redirect for better UX
      setTimeout(() => {
        if (isInvited.isInvited && isInvited.isInvited.status === 'pending') {
          navigate(`/organization/invitation/${isInvited.organizationId}`);
        } else {
          navigate('/connect/gitRepository');
        }
      }, 1500);
    } catch (error) {
      console.error(error);
      setError(error?.message || 'Verification failed. Please try again.');
      setLoading(false);
    }
  };

  // Handle resend code
  const handleResendCode = async () => {
    if (countdown > 0) return;

    try {
      setResendLoading(true);
      setError('');

      await verificationCode({ email });

      setSuccess('Verification code resent successfully!');
      setCountdown(60); // Reset countdown
    } catch (error) {
      console.error(error);
      setError(error?.message || 'Failed to resend code. Please try again.');
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="rounded-md p-5 min-w-[40%] text-left">
      <div className="flex text-white flex-col gap-y-8">
        {/* Logo and header */}
        {/* <div className="flex justify-center mb-2">
          <div className="h-14 w-14 bg-gradient-to-br from-whatsapp-primaryGreen to-emerald-600 rounded-xl flex items-center justify-center shadow-lg relative">
            <Mail className="h-7 w-7 text-white" />
            <div className="absolute -inset-0.5 bg-gradient-to-br from-whatsapp-primaryGreen to-emerald-600 rounded-xl blur-sm opacity-50"></div>
          </div>
        </div> */}

        {/* Header section */}
        <div className="text-center mb-2">
          <h2 className="text-3xl font-bold mb-4 text-white">
            Verify Your{' '}
            <span className="text-whatsapp-primaryGreen">Email</span>
          </h2>
          <p className="text-base text-gray-400 max-w-md mx-auto">
            A verification code has been sent to{' '}
            <span className="text-whatsapp-primaryGreen font-medium">
              {email}
            </span>
            . Please check your inbox, and don't forget to look in your spam
            folder if you don't see it.
          </p>
        </div>

        {/* Main content */}
        <div className="bg-[#0c1317] rounded-xl p-7 shadow-xl border border-gray-800 relative">
          {/* Subtle decorative element */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-whatsapp-primaryGreen/5 rounded-bl-full -z-10"></div>
          <div className="absolute bottom-0 left-0 w-16 h-16 bg-whatsapp-primaryGreen/5 rounded-tr-full -z-10"></div>

          {/* Error message */}
          {/* {error && (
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
              <span>{error}</span>
            </div>
          )} */}

          {/* Success message */}
          {/* {success && (
            <div className="mb-6 p-4 bg-green-900/20 border-l-4 border-green-500 rounded-r-md text-green-200 text-sm flex items-start">
              <div className="bg-green-500/20 p-1 rounded-full mr-3 mt-0.5">
                <CheckCircle className="h-4 w-4" />
              </div>
              <span>{success}</span>
            </div>
          )} */}

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">
                Enter Verification Code
              </label>
              <div className="flex justify-center">
                <OTPInput
                  inputStyle={{
                    background: '#1a2329',
                    border: '0px solid white',
                    borderRadius: '10px',
                    width: '100%',
                    height: '70px',
                    margin: '10px',
                    fontSize: '32px',
                    fontWeight: '500',
                    backgroundColor: '#1a2329',
                    outline: 'none',
                  }}
                  value={code}
                  onChange={setCode}
                  numInputs={4}
                  renderSeparator={<span className="w-4"></span>}
                  renderInput={(props) => (
                    <input
                      {...props}
                      className="w-16 h-16 md:w-80 md:h-20 text-center text-2xl font-bold bg-[#1a2329] border border-gray-700 rounded-lg focus:outline-none focus:border-whatsapp-primaryGreen text-white transition-colors"
                    />
                  )}
                />
              </div>
            </div>

            {/* Verify button */}
            <div className="pt-3">
              <Button
                loading={loading}
                text="Verify Email"
                icon={CheckCircle}
                disabled={code.length !== 4}
                buttonClasses="w-full py-4 text-[16px] font-medium rounded-lg"
                onClick={handleVerifyAccount}
              />
            </div>

            {/* Resend code section */}
            <div className="flex flex-col items-center space-y-3 pt-2">
              <div className="text-sm text-gray-400 flex items-center">
                <Timer className="h-4 w-4 mr-2" />
                {countdown > 0 ? (
                  <span>Resend code in {formatTime(countdown)}</span>
                ) : (
                  <span>Didn't receive the code?</span>
                )}
              </div>

              <Button
                loading={resendLoading}
                text="Resend Code"
                icon={RefreshCw}
                disabled={countdown > 0}
                variant="outline"
                buttonClasses="py-2.5 text-sm font-medium rounded-lg"
                onClick={handleResendCode}
              />
            </div>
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

export { VerifyAccount };
