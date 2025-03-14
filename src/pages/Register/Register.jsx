import { Lock, Mail, UserRound } from 'lucide-react';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../components/Button/Button';
import FlexibleInput from '../../components/Input/Input';
import { Error } from '../../config/helpers/toast-helper';
import { useAuthStore } from '../../store/auth';

const Register = (props) => {
  const { signup } = useAuthStore();

  let navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  let handleSignup = async () => {
    try {
      if (!name.length || !email.length || !password.length) {
        Error(`All fields are required`);
        return;
      }
      setLoading(true);

      let payload = {
        firstName: name.split(' ')[0],
        lastName: name.split(' ').slice(1).join(' '),
        email,
        password,
      };
      console.log(payload);
      await signup(payload);
      localStorage.setItem('email', email);
      setLoading(false);
      navigate('/auth/verifyAccount');
    } catch (error) {
      console.log(error);
    }
  };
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
        <div className="h-[240px] flex flex-col gap-y-5">
          <FlexibleInput
            placeholder="Name"
            icon={UserRound}
            iconClass="text-whatsapp-primaryGreen"
            className={
              ' p-2 py-4 outline-none text-secondary border-none active:outline-none text-left text-[16px] text-white'
            }
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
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
        </div>
        <div className="flex gap-x-3">
          <Button
            text={'Register Now'}
            buttonClasses={
              'text-[16px] w-full p-2 py-3 font-semibold rounded-lg'
            }
            loading={loading}
            onClick={handleSignup}
            disabled={!name.length || !email.length || !password.length}
          />
        </div>
      </div>
    </div>
  );
};

Register.propTypes = {};

export { Register };
