import React, { useEffect, useState } from 'react';
import OTPInput from 'react-otp-input';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/Button/Button';
import { useAuthStore } from '../../store/auth';

const VerifyAccount = (props) => {
  let { verifyAccount, verificationCode } = useAuthStore();

  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [disabledResetButton, setDisabledResetButton] = useState(true);

  useEffect(() => {
    let email = localStorage.getItem('email');
    if (!email) {
      navigate('/auth/login');
    }
    setEmail(email);
  }, []);

  useEffect(() => {
    // sendCode()
    setTimeout(() => {
      setDisabledResetButton(false);
    }, 60000);
  }, []);

  let navigate = useNavigate();

  let handleVerifyAccount = async () => {
    try {
      setLoading(true);
      let { success, isInvited } = await verifyAccount({ code, email: email });

      setLoading(false);
      if (!success) return;
      if (isInvited.isInvited && isInvited.isInvited.status === 'pending') {
        navigate(`/organization/invitation/${isInvited.organizationId}`);
      } else {
        navigate('/connect/gitRepository');
      }
    } catch (error) {
      console.log(error);
      throw error;
    }
  };

  let handleVerificationCode = async () => {
    try {
      await verificationCode({ email: email });
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className={`text-white flex flex-col`}>
      <div className="mb-[60px]">
        <div className="text-[34px] font-medium leading-[54px] text-white">
          Verify Your Email
        </div>
        <div className="font-normal text-[18px] leading-[26px] text-white">
          A verification code has been sent to your email. Please check your
          inbox, and don’t forget to look in your{' '}
          <span className="text-whatsapp-primaryGreen">spam folder</span> if you
          don’t see it.
        </div>
      </div>
      {/* max-w-[325px] */}
      <div className="flex-grow mb-10  mx-auto">
        <OTPInput
          className={``}
          inputStyle={{
            background: '#202C33',
            border: '0px solid white',
            borderRadius: '10px',
            width: '100%',
            height: '90px',
            margin: '10px',
            fontSize: '32px',
            fontWeight: '500',
            backgroundColor: '#202C33',
            outline: 'none',
          }}
          value={code}
          onChange={setCode}
          numInputs={4}
          renderInput={(props) => <input {...props} />}
        />
      </div>
      <div className="">
        <Button
          disabled={code.length !== 4}
          onClick={handleVerifyAccount}
          loading={loading}
          //   fullWidth={true}
          //   isDisabled={loading}
          //   isActive={code.length === 4}
          text={'Verify'}
          buttonClasses={'text-[18px] font-medium px-7 py-3 w-full'}
        />
      </div>
      <div className="mt-3">
        <Button
          buttonClasses={`text-[18px] font-medium px-7 py-3 w-full`}
          onClick={handleVerificationCode}
          disabled={disabledResetButton}
          text={'Resend Code'}
          // classes={`text-[18px] font-medium px-7 py-3 ${
          //   !disabledResetButton ? "bg-[#2A1C50]" : ""
          // }`}
        />
      </div>
    </div>
  );
};

VerifyAccount.propTypes = {};

export { VerifyAccount };
