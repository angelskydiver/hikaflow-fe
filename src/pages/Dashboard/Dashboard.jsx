import React from 'react';
import { Dashboard as DashboardComponent } from '../../components/Dashboard/Dashboard';
const Dashboard = (props) => {
  return (
    <div className="w-full">
      <DashboardComponent />
    </div>
  );
};

Dashboard.propTypes = {};

export { Dashboard };
