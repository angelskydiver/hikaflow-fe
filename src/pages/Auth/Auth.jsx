import React from 'react';
import { Outlet } from 'react-router-dom';
import FeatureCarousel from '../../components/FeatureCarousel';

const Auth = (props) => {
  return (
    <div className="grid grid-cols-2 py-auto bg-whatsapp-black h-[100vh] w-100% overflow-auto scroll-bar">
      <div
        className="text-2xl font-semibold my-auto relative"
        style={{ color: 'var(--text-color)' }}
      >
        {/* Left section with carousel */}
        <FeatureCarousel />
      </div>
      <div className="mt-[80px]">
        <div className="max-w-[90%] md:max-w-[521px] mx-auto">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

Auth.propTypes = {};

export { Auth };

