import React from 'react';
import SubscriptionAlert from '../Alerts/SubscriptionAlert';

const DashboardLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-whatsapp-gray to-whatsapp-secondaryGreen/20">
      <SubscriptionAlert />
      {children}
    </div>
  );
};

export default DashboardLayout;
