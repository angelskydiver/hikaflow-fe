import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useOrganizationStore } from '../../store/organization';

const OrganizationInvite = () => {
  let { organizationInfo, acceptInvitation } = useOrganizationStore();

  let { id } = useParams();
  let navigate = useNavigate();
  const location = useLocation();
  const fullURL = `${window?.location?.origin}${location?.pathname}${location?.search}${location?.hash}`;

  let [organization, setOrganization] = useState(null);
  useEffect(() => {
    fetchUrgInfo();
  }, []);

  useEffect(() => {
    if (!localStorage.getItem('accessToken')) {
      // localStorage.setItem('redirectUrl', fullURL);
      navigate('/auth/login');
    }
  }, []);

  async function fetchUrgInfo() {
    let fetchedOrganization = await organizationInfo(id);
    setOrganization(fetchedOrganization);
  }

  async function acceptOrgInvitation() {
    await acceptInvitation(id);
    navigate('/');
  }
  return (
    <div
      className="min-h-screen flex items-center justify-center bg-gray text-white"
      style={{
        backgroundColor: '#111B21', // Gray theme background
      }}
    >
      {/* Invitation Card */}
      <div
        className="max-w-md w-full bg-secondaryGreen p-6 rounded-lg shadow-lg text-center transform transition-transform hover:scale-105 relative"
        style={{
          backgroundColor: '#222E35', // Secondary green
        }}
      >
        {/* Title */}
        <h2
          className="text-[28px] font-bold text-primaryGreen mb-4"
          style={{ color: '#00A884' }}
        >
          You're Invited!
        </h2>

        {/* Message */}
        <p className="text-[16px] text-disabledGray mb-6 leading-relaxed">
          Join{' '}
          <span className="text-primaryGreen font-semibold">
            {console.log('organizationInfo: ', organization)}
            {organization?.organization?.name}
          </span>{' '}
          and collaborate with like-minded individuals. This invitation was sent
          to you by{' '}
          <span className="text-primaryGreenDarkShade font-medium">
            {`${organization?.user?.firstName} ${organization?.user?.lastName}`}
          </span>
          .
        </p>

        {/* Decorative Divider */}
        <div
          className="h-[2px] w-2/3 mx-auto mb-6 rounded-full"
          style={{
            backgroundColor: '#00A884',
          }}
        ></div>

        {/* Accept Invitation Button */}
        <button
          className="w-full py-3 outline-none active:outline-none rounded-lg text-[16px] font-semibold bg-gradient-to-r from-primaryGreen to-primaryGreenDarkShade text-black shadow-md transition-transform hover:scale-105 focus:ring focus:ring-primaryGreenDarkShade"
          style={{
            backgroundImage: 'linear-gradient(to right, #00A884, #008c6e)',
          }}
          onClick={acceptOrgInvitation}
        >
          Accept Invitation
        </button>

        {/* Glowing Background Circle */}
        <div
          className="absolute -z-10 w-[400px] h-[400px] bg-primaryGreen opacity-20 rounded-full blur-3xl"
          style={{
            backgroundColor: '#00A884',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        ></div>
      </div>
    </div>
  );
};

export default OrganizationInvite;
