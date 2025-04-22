import { motion } from 'framer-motion';
import {
  Bug,
  Code,
  FileCode,
  GitPullRequest,
  Lock,
  MessageSquare,
  Shield,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useRepositoryStore } from '../../store/repository';
import { RepositoryScan } from '../Dashboard/RepositoryScan';

// Elegant loading skeleton for Repository Overview
const RepositoryLoadingSkeleton = () => (
  <div className="container mx-auto p-6 text-white animate-pulse">
    {/* Repository Overview Section */}
    <div className="mb-8">
      <div className="h-8 bg-whatsapp-secondaryGreen/70 rounded-md w-48 mb-6 flex items-center pl-4">
        <div className="h-4 w-4 rounded-full bg-whatsapp-primaryGreen/40 mr-2"></div>
        <div className="h-4 bg-whatsapp-primaryGreen/30 rounded flex-1"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/70 rounded-lg p-5 shadow-md border border-whatsapp-gray/20"
          >
            <div className="flex items-center mb-3">
              <div className="h-10 w-10 rounded-full bg-whatsapp-primaryGreen/20 flex items-center justify-center mr-3">
                <div className="h-5 w-5 rounded-full bg-whatsapp-primaryGreen/40"></div>
              </div>
              <div className="h-6 bg-whatsapp-gray/40 rounded w-16"></div>
            </div>
            <div className="h-4 bg-whatsapp-gray/30 rounded w-24"></div>
          </div>
        ))}
      </div>
    </div>

    {/* Advanced Analysis Section */}
    <div className="mb-8">
      <div className="h-8 bg-whatsapp-secondaryGreen/70 rounded-md w-48 mb-6 flex items-center pl-4">
        <div className="h-4 w-4 rounded-full bg-whatsapp-primaryGreen/40 mr-2"></div>
        <div className="h-4 bg-whatsapp-primaryGreen/30 rounded flex-1"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/70 rounded-lg p-5 shadow-md border border-whatsapp-gray/20"
          >
            <div className="flex items-center mb-3">
              <div className="h-10 w-10 rounded-full bg-whatsapp-primaryGreen/20 flex items-center justify-center mr-3">
                <div className="h-5 w-5 rounded-full bg-whatsapp-primaryGreen/40"></div>
              </div>
              <div className="h-6 bg-whatsapp-gray/40 rounded w-16"></div>
            </div>
            <div className="h-4 bg-whatsapp-gray/30 rounded w-24"></div>
          </div>
        ))}
      </div>
    </div>

    {/* Issues Lists */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {[1, 2].map((i) => (
        <div
          key={i}
          className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/70 rounded-lg p-6 shadow-md border border-whatsapp-gray/30"
        >
          <div className="h-7 bg-whatsapp-secondaryGreen/70 rounded-md w-64 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4].map((j) => (
              <div
                key={j}
                className="flex justify-between items-center p-3 bg-whatsapp-gray/30 rounded-lg"
              >
                <div className="h-4 bg-whatsapp-gray/40 rounded w-48"></div>
                <div className="h-6 w-6 rounded-full bg-whatsapp-gray/40"></div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);

// Enhanced InfoCard Component (replacing the one from Dashboard)
const EnhancedInfoCard = ({ title, value, icon: Icon, color = 'emerald' }) => {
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
        <div
          className={`flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-gray/20 mr-3 ${textColor}`}
        >
          <Icon className="h-5 w-5" />
        </div>
        <h3 className="text-2xl font-bold text-white">{value}</h3>
      </div>
      <p className="text-gray-300 text-sm">{title}</p>
    </motion.div>
  );
};

// Enhanced IssuesList Component
const EnhancedIssuesList = ({ title, issues, type }) => {
  const getIconColor = () => {
    return type === 'code' ? 'text-amber-400' : 'text-red-400';
  };

  const getIconBg = () => {
    return type === 'code' ? 'bg-amber-500/20' : 'bg-red-500/20';
  };

  const getIcon = () => {
    return type === 'code' ? (
      <Bug className="h-5 w-5" />
    ) : (
      <Shield className="h-5 w-5" />
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-lg p-6 shadow-md border border-whatsapp-gray/30 h-full"
    >
      <div className="flex items-center gap-2 mb-4">
        <div className={`${getIconBg()} p-1.5 rounded-lg`}>
          <div className={getIconColor()}>{getIcon()}</div>
        </div>
        <h3 className="text-lg font-bold text-white">{title}</h3>
      </div>

      {issues.length > 0 ? (
        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
          {issues.map((issue, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex justify-between items-center p-3 bg-whatsapp-gray/30 rounded-lg hover:bg-whatsapp-gray/40 transition-colors"
            >
              <span className="text-sm text-gray-300">{issue.title}</span>
              <span
                className={`text-xs px-2 py-1 rounded-full ${
                  type === 'code'
                    ? 'bg-amber-500/20 text-amber-400'
                    : 'bg-red-500/20 text-red-400'
                }`}
              >
                {issue.count}
              </span>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-10 text-gray-400">
          <p>No issues found</p>
        </div>
      )}
    </motion.div>
  );
};

const RepositoryOverview = () => {
  let { repositoryStats, getRepositoryStatsById } = useRepositoryStore();
  let { id } = useParams();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchRepoInfo();
  }, [id]);

  async function fetchRepoInfo() {
    setIsLoading(true);
    await getRepositoryStatsById(id);
    // Add a small delay for smooth transition
    setTimeout(() => setIsLoading(false), 800);
  }

  // Define color mappings for different cards
  const getCardColor = (index) => {
    const colors = ['emerald', 'amber', 'blue', 'purple', 'red'];
    return colors[index % colors.length];
  };

  return (
    <div className="min-h-screen w-[calc(100vw-366px)] relative">
      {/* Background decorations */}
      <div className="absolute top-[-100px] right-[-100px] w-80 h-80 bg-whatsapp-primaryGreen opacity-5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-[-100px] left-[-150px] w-96 h-96 bg-whatsapp-primaryGreen opacity-5 rounded-full blur-3xl pointer-events-none"></div>
      {repositoryStats?.isScanned ? (
        isLoading ? (
          <RepositoryLoadingSkeleton />
        ) : (
          <div className="container mx-auto p-6 text-white mb-10 relative z-10">
            {repositoryStats ? (
              <>
                <section className="mb-8">
                  <h2 className="text-2xl font-bold mb-6 text-whatsapp-primaryGreen flex items-center gap-2">
                    <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
                      <GitPullRequest className="h-6 w-6 text-whatsapp-primaryGreen" />
                    </div>
                    Repository Overview
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <EnhancedInfoCard
                      title="PRs Assisted"
                      value={repositoryStats.pullRequests}
                      icon={GitPullRequest}
                      color={getCardColor(2)}
                    />
                    <EnhancedInfoCard
                      title="Comments"
                      value={repositoryStats.comments}
                      icon={MessageSquare}
                      color={getCardColor(2)}
                    />
                    <EnhancedInfoCard
                      title="Code Issues"
                      value={repositoryStats.codeIssues}
                      icon={Bug}
                      color={getCardColor(2)}
                    />
                    <EnhancedInfoCard
                      title="Security Concerns"
                      value={repositoryStats.securityIssues}
                      icon={Shield}
                      color={getCardColor(2)}
                    />
                  </div>
                </section>

                <section className="mb-8">
                  <h2 className="text-2xl font-bold mb-6 text-whatsapp-primaryGreen flex items-center gap-2">
                    <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
                      <Code className="h-6 w-6 text-whatsapp-primaryGreen" />
                    </div>
                    Advanced Analysis
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <EnhancedInfoCard
                      title="Dead Code"
                      value={repositoryStats.deadCode}
                      icon={FileCode}
                      color={getCardColor(0)}
                    />
                    <EnhancedInfoCard
                      title="Duplicate Code"
                      value={repositoryStats.duplicateCode}
                      icon={Code}
                      color={getCardColor(0)}
                    />
                    <EnhancedInfoCard
                      title="Secret Detection"
                      value={repositoryStats.hardcodedSecret}
                      icon={Lock}
                      color={getCardColor(0)}
                    />
                  </div>
                </section>
              </>
            ) : null}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <section>
                <EnhancedIssuesList
                  title="Most Occurring Code Issues"
                  issues={repositoryStats.topCodeSmellIssues.map((data) => ({
                    title: data.issue,
                    count: data._count.issue,
                  }))}
                  type="code"
                />
              </section>

              <section>
                <EnhancedIssuesList
                  title="Most Occurring Security Issues"
                  issues={repositoryStats.topSecurityIssues.map((data) => ({
                    title: data.issue,
                    count: data._count.issue,
                  }))}
                  type="security"
                />
              </section>
            </div>
          </div>
        )
      ) : (
        <RepositoryScan onceCompleted={fetchRepoInfo} />
      )}
    </div>
  );
};

export { RepositoryOverview };
