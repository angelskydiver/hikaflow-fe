import {
  AlertTriangle,
  Bug,
  Code,
  FileKey,
  GitPullRequestArrow,
  Layers2,
  Lock,
  MessageCircle,
  Shield,
} from 'lucide-react';
import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { IdentifierType } from '../../config/constants/identifier';
import { usePullRequestStore } from '../../store/pullRequests';
import { useRepositoryStore } from '../../store/repository';
import { Header } from '../Header/Header';
import NoRepoFound from '../NoRepoFound/NoRepoFound';
import { PullRequests } from '../PullRequests/PullRequests';
import { useAuthStore } from './../../store/auth';

export const InfoCard = ({ title, value, icon }) => {
  return (
    <div className="bg-whatsapp-secondaryGreen rounded-lg p-4 flex flex-col">
      <div className="flex items-center mb-2">
        {/* {Icon && <Icon className="h-5 w-5 text-whatsapp-primaryGreen mr-2" />} */}
        <h3 className="text-sm text-whatsapp-disabledGray font-medium">
          {title}
        </h3>
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
    </div>
  );
};

export const IssueItem = ({ issue, type }) => {
  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical':
        return 'text-red-500';
      case 'high':
        return 'text-orange-500';
      case 'error':
        return 'text-red-400';
      case 'warning':
        return 'text-yellow-400';
      case 'medium':
        return 'text-yellow-500';
      case 'info':
        return 'text-blue-400';
      default:
        return 'text-whatsapp-disabledGray';
    }
  };

  const getIcon = () => {
    if (type === 'security') {
      switch (issue.severity) {
        case 'critical':
          return <Shield className="h-4 w-4 text-red-500 mr-2" />;
        case 'high':
          return <AlertTriangle className="h-4 w-4 text-orange-500 mr-2" />;
        default:
          return <Lock className="h-4 w-4 text-yellow-500 mr-2" />;
      }
    } else {
      switch (issue.severity) {
        case 'error':
          return <Bug className="h-4 w-4 text-red-400 mr-2" />;
        case 'warning':
          return <AlertTriangle className="h-4 w-4 text-yellow-400 mr-2" />;
        default:
          return <Code className="h-4 w-4 text-blue-400 mr-2" />;
      }
    }
  };

  return (
    <div className="flex items-center justify-between py-3 border-b border-whatsapp-secondaryGreen">
      <div className="flex items-center">
        {getIcon()}
        <span className={`${getSeverityColor(issue.severity)} mr-2`}>•</span>
        <span className="text-white">{issue.title}</span>
      </div>
      <div className="bg-whatsapp-secondaryGreen px-2 py-1 rounded-full text-xs text-white">
        {issue.count}
      </div>
    </div>
  );
};

export const IssuesList = ({ title, issues, type }) => {
  return (
    <div className="bg-whatsapp-gray rounded-lg p-4 border border-whatsapp-secondaryGreen">
      <h3 className="text-lg font-semibold text-whatsapp-primaryGreen mb-4">
        {title}
      </h3>
      <div className="space-y-1">
        {issues.map((issue, index) => (
          <IssueItem key={index} issue={issue} type={type} />
        ))}
      </div>
    </div>
  );
};

const Dashboard = (props) => {
  let { registerCred } = useAuthStore();
  let { recentPullRequests, fetchRecentPullRequests } = usePullRequestStore();
  let { repositories, dashboardStats, fetchRepositoryStats } =
    useRepositoryStore();

  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    getRepositoryStats();
  }, []);

  async function getRepositoryStats() {
    try {
      let code = searchParams.get('installation_id');
      if (code) {
        let payload = {
          type: IdentifierType.GITHUB,
          value: code,
        };
        await registerCred(payload);
        navigate('/');
        // setLoading(false);
        // return;
      }
      fetchRepositoryStats();
      fetchRecentPullRequests();
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <div className="px-3 py-2">
      <div className=" h-[56px] flex justify-between items-center">
        {/* <div className="text-[18px] text-white font-semibold">Dashboard</div> */}
        <Header />
      </div>
      <div className="grid grid-cols-4 gap-2">
        <InfoCard
          title={'Total PRs Assisted'}
          value={dashboardStats?.pullRequests}
          icon={<GitPullRequestArrow className="text-md" />}
        />
        <InfoCard
          title={'Comments'}
          value={dashboardStats?.comments}
          icon={<MessageCircle className="text-lg" />}
        />
        <InfoCard
          title={'Code Issues'}
          value={dashboardStats?.codeIssues}
          icon={<FileKey className="text-lg" />}
        />
        <InfoCard
          title={' Security Concerns'}
          value={dashboardStats?.securityIssues}
          icon={<Layers2 />}
        />

        <div className="col-span-4">
          {repositories.length &&
          repositories[0].organizationRepositories.length ? (
            <PullRequests data={recentPullRequests} />
          ) : (
            <NoRepoFound />
          )}
        </div>
      </div>
    </div>
  );
};

Dashboard.propTypes = {};

export { Dashboard };
