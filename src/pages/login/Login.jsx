import { Lock, Mail } from 'lucide-react';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../components/Button/Button';
import FlexibleInput from '../../components/Input/Input';
import { useAuthStore } from '../../store/auth';

const Login = (props) => {
  let { login, verificationCode } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  let navigate = useNavigate();

  let handleLogin = async () => {
    try {
      let payload = {
        email,
        password,
      };
      let { account, isInvited } = await login(payload);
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
      console.log(error);
    }
  };
  return (
    <div className="rounded-md p-5 min-w-[40%] text-left">
      <div className="flex text-white flex-col gap-y-10">
        <div className="text-[18px] font-light mb-6">
          <div className="text-[32px] font-semibold">Welcome Back</div>
          Don't have an account?{' '}
          <Link
            to="/auth/signup"
            className="text-whatsapp-primaryGreen hover:underline cursor-pointer"
          >
            Register Now
          </Link>
        </div>
        <div className="h-[240px] flex flex-col gap-y-5">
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
          <FlexibleInput
            placeholder="Password"
            type="password"
            icon={Lock}
            iconClass="text-whatsapp-primaryGreen"
            className={
              ' p-2 py-4  outline-none text-secondary border-none active:outline-none text-left text-[16px] text-white'
            }
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Link
            to="/auth/forgetPassword"
            className="flex justify-end text-whatsapp-primaryGreen text-[16px] font-light cursor-pointer hover:underline"
          >
            Forget Password?
          </Link>
        </div>
        <div className="flex gap-x-3">
          {console.log(
            '!email.length || !password.length:' + email.length,
            password.length
          )}
          <Button
            loading={loading}
            text={'Login'}
            disabled={!email.length || !password.length}
            buttonClasses={
              'text-[16px] w-full p-2 py-3 font-semibold rounded-lg'
            }
            onClick={handleLogin}
          />
        </div>
      </div>
    </div>
  );
};

Login.propTypes = {};

export { Login };
