import { createBrowserRouter, Navigate } from 'react-router-dom';
import CollaboratorProfile from '../components/Collaborators/CollaboratorProfile';
import Issues from '../components/Issues/Issues';
import { Auth } from '../pages/Auth/Auth';
import { GitConnect } from '../pages/ConnectRepository/ConnectRepository';
import { Dashboard } from '../pages/Dashboard/Dashboard';
import { DashboardLayout } from '../pages/DashboardLayout/DashboardLayout';
import { ForgetPassword } from '../pages/ForgetPassword/ForgetPassword';
import { Login } from '../pages/login/Login';
import OrganizationInvite from '../pages/OrganizationInvitation/OrganizationInvitation';
import PaymentPage from '../pages/PaymentPage';
import PricingPage from '../pages/PricingPage';
import Profile from '../pages/Profile/Profile';
import { ReferralRegister } from '../pages/Register/ReferralRegister';
import { Register } from '../pages/Register/Register';
import CodeAnalysisStats from '../pages/Report/Report';
import { Repository } from '../pages/Repository/Repository';
import TeamActivityDetail from '../pages/TeamActivityDetail/TeamActivityDetail';
import Settings from '../pages/TeamSettings/TeamSettings';
import { VerifyAccount } from '../pages/VerifyAccount/VerifyAccount';

export const router = createBrowserRouter([
  {
    path: '/referral/:affiliateId',
    element: <ReferralRegister />,
    name: 'ReferralRegister',
  },
  {
    path: '/auth',
    element: (
      // <ProtectedRoute requireAuth={false}>
      <Auth />
      // </ProtectedRoute>
    ),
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
    element: (
      // <ProtectedRoute requireAuth={true}>
      <GitConnect />
      //  </ProtectedRoute>
    ),
    name: 'connectRepository',
  },
  {
    path: '/organization/invitation/:id',
    element: (
      // <ProtectedRoute requireAuth={true}>
      <OrganizationInvite />
      // </ProtectedRoute>
    ),
  },
  {
    path: '/',
    element: (
      // <ProtectedRoute requireAuth={true}>
      <DashboardLayout />
      // </ProtectedRoute>
    ),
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
        path: 'repository/:id/issues',
        element: <Issues />,
      },
      {
        path: 'repository/report/:prId',
        element: <CodeAnalysisStats />,
      },
      {
        path: 'settings',
        element: <Settings />,
      },
      {
        path: 'collaborator/:id',
        element: <CollaboratorProfile />,
      },
      {
        path: 'profile',
        element: <Profile />,
      },
      {
        path: 'team-activity/:teamId',
        element: <TeamActivityDetail />,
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
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
