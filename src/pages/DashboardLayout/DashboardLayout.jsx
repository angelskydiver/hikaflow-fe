import React, { useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import TopAlertBar from '../../components/Alertbar/Alertbar';
import GitContributorNameAlert from '../../components/Alertbar/GitContributorNameAlert';
import { Sidebar } from '../../components/Sidebar/Sidebar';
import { useModalStore } from '../../store/modal';
import { useOrganizationStore } from '../../store/organization';
import { useUserStore } from '../../store/user';

const DashboardLayout = () => {
  let { handleCreateOrganizationModal } = useModalStore();
  let { isOrganizationExist, organizationExist } = useOrganizationStore();
  let { fetchUserInfo } = useUserStore();

  let navigate = useNavigate();
  useEffect(() => {
    if (!localStorage.getItem('userId')) {
      navigate('/auth/login');
    }

    // if (localStorage.getItem('redirectUrl')) {
    //   window.location.href = localStorage.getItem('redirectUrl');
    //   localStorage.removeItem('redirectUrl');
    //   return;
    // }

    fetchUserInfo();
    organizationExist();
  }, []);
  return (
    <div className="h-screen w-screen overflow-hidden">
      <div className="flex">
        <div className="flex-1">
          <Sidebar />
        </div>
        <div className="w-[calc(100vw-366px)] flex flex-col flex-grow">
          <div className="">
            {!isOrganizationExist ? (
              <TopAlertBar
                onCreateOrganization={() => handleCreateOrganizationModal(true)}
              />
            ) : null}
            <GitContributorNameAlert />
          </div>
          {/* <Header /> */}
          <main className="flex-grow overflow-auto scroll-bar">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};

export { DashboardLayout };
