import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Bug,
  Code,
  GitPullRequestArrow,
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

export const InfoCard = ({ title, value, icon: Icon, color = 'emerald' }) => {
  // Define color classes based on the color prop
  const colorClasses = {
    emerald: 'from-emerald-500/20 to-emerald-400/5 text-emerald-400',
    amber: 'from-amber-500/20 to-amber-400/5 text-amber-400',
    blue: 'from-blue-500/20 to-blue-400/5 text-blue-400',
    purple: 'from-purple-500/20 to-purple-400/5 text-purple-400',
    red: 'from-red-500/20 to-red-400/5 text-red-400',
  };

  const bgGradient = `bg-gradient-to-br ${colorClasses[color]?.split(' ')[0]} ${
    colorClasses[color]?.split(' ')[1]
  }`;
  const textColor = colorClasses[color]?.split(' ')[2] || 'text-emerald-400';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`rounded-lg p-5 transition-all duration-300 transform hover:-translate-y-1 ${bgGradient} border border-whatsapp-gray/30 shadow-md hover:shadow-lg`}
    >
      <div className="flex items-center mb-3">
        {Icon && (
          <div
            className={`flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-gray/20 mr-3 ${textColor}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
        <h3 className="text-2xl font-bold text-white">{value}</h3>
      </div>
      <p className="text-gray-300 text-sm">{title}</p>
    </motion.div>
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
      }
      fetchRepositoryStats();
      fetchRecentPullRequests();
    } catch (error) {
      console.log(error);
    }
  }

  // Define color mappings for different cards
  const getCardColor = (index) => {
    const colors = ['emerald', 'amber', 'blue', 'purple', 'red'];
    return colors[index % colors.length];
  };

  return (
    <div className="px-3 py-2">
      <div className="h-[56px] flex justify-between items-center">
        <Header />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <InfoCard
          title={'Total PRs Assisted'}
          value={dashboardStats?.pullRequests}
          icon={GitPullRequestArrow}
          color={getCardColor(0)}
        />
        <InfoCard
          title={'Comments'}
          value={dashboardStats?.comments}
          icon={MessageCircle}
          color={getCardColor(1)}
        />
        <InfoCard
          title={'Code Issues'}
          value={dashboardStats?.codeIssues}
          icon={Bug}
          color={getCardColor(2)}
        />
        <InfoCard
          title={'Security Concerns'}
          value={dashboardStats?.securityIssues}
          icon={Shield}
          color={getCardColor(3)}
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
