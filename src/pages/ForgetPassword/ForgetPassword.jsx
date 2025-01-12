import { Lock, Mail } from 'lucide-react';
import React, { useState } from 'react';
import OTPInput from 'react-otp-input';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../components/Button/Button';
import FlexibleInput from '../../components/Input/Input';
import { useAuthStore } from '../../store/auth';

const ForgetPassword = (props) => {
  let { verificationCode, updatePassword } = useAuthStore();

  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [code, setCode] = useState('');
  const [emailVIew, setEmailView] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleSubmitEvent = async () => {
    setLoading(true);
    if (emailVIew) {
      await verificationCode({ email: email });
      setEmailView((prev) => !prev);
    } else {
      await updatePassword({ email, newPassword, code });
      navigate('/auth/login');
    }
    setLoading(false);
  };

  return (
    <div className="rounded-md p-5 min-w-[40%] text-left">
      <div className="flex text-white flex-col gap-y-10">
        <div className="text-[18px] font-light mb-6">
          <div className="text-[32px] font-semibold">Reset your password</div>
          Remember your password?{' '}
          <Link
            to={'/auth/login'}
            className="text-whatsapp-primaryGreen hover:underline cursor-pointer"
          >
            Login Now
          </Link>
        </div>
        <div className=" flex flex-col gap-y-1">
          <>
            {emailVIew ? (
              <FlexibleInput
                placeholder="Email"
                type="email"
                icon={Mail}
                iconClass="text-whatsapp-primaryGreen"
                className={
                  ' p-2 py-4  outline-none text-secondary border-none active:outline-none text-left text-[16px] text-white'
                }
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            ) : (
              <>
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

                <FlexibleInput
                  placeholder="New Password"
                  type="password"
                  icon={Lock}
                  iconClass="text-whatsapp-primaryGreen"
                  className={
                    ' p-2 py-4  outline-none text-secondary border-none active:outline-none text-left text-[16px] text-white'
                  }
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </>
            )}
          </>
        </div>
        <div className="flex gap-x-3">
          <Button
            onClick={handleSubmitEvent}
            loading={loading}
            disabled={
              emailVIew
                ? !email.length
                : !newPassword.length || code.length !== 4
            }
            text={'Submit'}
            buttonClasses={
              'text-[16px] w-full p-2 py-3 font-semibold rounded-lg'
            }
          />
        </div>
      </div>
    </div>
  );
};

ForgetPassword.propTypes = {};

export { ForgetPassword };
