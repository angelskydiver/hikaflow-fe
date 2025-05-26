import { createBrowserRouter } from 'react-router-dom';
import CollaboratorProfile from '../components/Collaborators/CollaboratorProfile';
import { InviteUsersForm } from '../components/InviteUserForm/InviteUserForm';
import { Auth } from '../pages/Auth/Auth';
import { Collaborators } from '../pages/Collaborators/Collaborators';
import { GitConnect } from '../pages/ConnectRepository/ConnectRepository';
import { Dashboard } from '../pages/Dashboard/Dashboard';
import { DashboardLayout } from '../pages/DashboardLayout/DashboardLayout';
import { ForgetPassword } from '../pages/ForgetPassword/ForgetPassword';
import { Login } from '../pages/login/Login';
import OrganizationInvite from '../pages/OrganizationInvitation/OrganizationInvitation';
import PaymentPage from '../pages/PaymentPage';
import PricingPage from '../pages/PricingPage';
import { Register } from '../pages/Register/Register';
import CodeAnalysisStats from '../pages/Report/Report';
import { Repository } from '../pages/Repository/Repository';
import { VerifyAccount } from '../pages/VerifyAccount/VerifyAccount';

export const router = createBrowserRouter([
  {
    path: '/auth',
    element: <Auth />,
    name: 'Auth',
    children: [
      {
        path: 'login',
        element: <Login />,
      },
      {
        path: 'signup',
        element: <Register />,
      },
      {
        path: 'verifyAccount',
        element: <VerifyAccount />,
      },
      {
        path: 'forgetPassword',
        element: <ForgetPassword />,
      },
    ],
  },
  {
    path: '/connect/gitRepository',
    element: <GitConnect />,
    name: 'connectRepository',
  },
  {
    path: '/organization/invitation/:id',
    element: <OrganizationInvite />,
  },
  {
    path: '/',
    element: <DashboardLayout />,
    name: 'dashboard',
    children: [
      {
        path: '/',
        element: <Dashboard />,
      },
      {
        path: 'repository/:id/:orgId',
        element: <Repository />,
      },
      {
        path: 'repository/report/:prId',
        element: <CodeAnalysisStats />,
      },
      {
        path: 'settings',
        element: <InviteUsersForm />,
      },
      {
        path: 'collaborators',
        element: <Collaborators />,
      },
      {
        path: 'collaborator/:id',
        element: <CollaboratorProfile />,
      },
      {
        path: 'pricing',
        element: <PricingPage />,
      },
      {
        path: 'payment',
        element: <PaymentPage />,
      },
    ],
  },
]);
