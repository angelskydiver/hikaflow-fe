import {
  ArrowLeft,
  Award,
  Brain,
  ChevronUp,
  Code,
  GitPullRequest,
  Heart,
  LineChart,
  Shield,
  Target,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  CartesianGrid,
  Legend,
  Line,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  LineChart as RechartsLineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useCollaboratorStore } from '../../store/collaborator';
import AdvancedMetrics from './AdvancedMetrics';

// Custom color palette
const colors = {
  primary: '#00A884',
  secondary: '#128C7E',
  accent1: '#25D366',
  accent2: '#34B7F1',
  accent3: '#075E54',
  warning: '#FFA726',
  error: '#EF5350',
  success: '#66BB6A',
  neutral: '#A0AEC0',
  gradient: {
    start: '#00A884',
    mid: '#128C7E',
    end: '#075E54',
  },
  background: {
    dark: '#111B21',
    medium: '#2A3942',
    light: '#3B4A54',
  },
  chart: {
    green: ['#66BB6A', '#4CAF50', '#43A047', '#388E3C', '#2E7D32'],
    blue: ['#64B5F6', '#42A5F5', '#2196F3', '#1E88E5', '#1976D2'],
    orange: ['#FFB74D', '#FFA726', '#FF9800', '#FB8C00', '#F57C00'],
    purple: ['#BA68C8', '#AB47BC', '#9C27B0', '#8E24AA', '#7B1FA2'],
  },
};

const ProfileSkeleton = () => (
  <div className="animate-pulse space-y-8 h-full">
    {/* Header Skeleton */}
    <div className="flex items-center justify-between px-8 py-4 border-b border-whatsapp-gray/20 bg-whatsapp-gray sticky top-0 z-10">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 bg-whatsapp-secondaryGreen/30 rounded-full"></div>
        <div>
          <div className="h-6 w-48 bg-whatsapp-secondaryGreen/30 rounded"></div>
          <div className="h-4 w-32 bg-whatsapp-secondaryGreen/30 rounded mt-2"></div>
        </div>
      </div>
    </div>

    <div className="px-8 space-y-8">
      {/* Profile Overview Skeleton */}
      <div className="bg-whatsapp-gray rounded-lg p-6 border border-whatsapp-gray/20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-32 bg-whatsapp-secondaryGreen/30 rounded-lg"></div>
          <div className="h-32 bg-whatsapp-secondaryGreen/30 rounded-lg"></div>
          <div className="h-32 bg-whatsapp-secondaryGreen/30 rounded-lg"></div>
        </div>
      </div>

      {/* Charts Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-whatsapp-gray rounded-lg p-6 border border-whatsapp-gray/20">
          <div className="h-8 w-40 bg-whatsapp-secondaryGreen/30 rounded mb-4"></div>
          <div className="h-[400px] bg-whatsapp-secondaryGreen/30 rounded-lg"></div>
        </div>
        <div className="bg-whatsapp-gray rounded-lg p-6 border border-whatsapp-gray/20">
          <div className="h-8 w-40 bg-whatsapp-secondaryGreen/30 rounded mb-4"></div>
          <div className="h-[400px] bg-whatsapp-secondaryGreen/30 rounded-lg"></div>
        </div>
      </div>
    </div>
  </div>
);

const MetricCard = ({ icon: Icon, title, value, trend, color }) => (
  <div className="p-4 bg-whatsapp-secondaryGreen/20 rounded-lg border border-whatsapp-secondaryGreen/30 hover:bg-whatsapp-secondaryGreen/30 transition-all duration-200">
    <div className="flex items-center mb-2">
      <Icon className="w-5 h-5 text-whatsapp-primaryGreen mr-2" />
      <span className="text-sm font-medium text-white">{title}</span>
    </div>
    <div className="flex items-baseline">
      <span className="text-2xl font-bold text-white">{value}</span>
      {trend && (
        <span
          className={`ml-2 text-sm ${
            trend >= 0 ? 'text-green-400' : 'text-red-400'
          }`}
        >
          <ChevronUp
            className={`w-4 h-4 inline ${trend < 0 ? 'rotate-180' : ''}`}
          />
          {Math.abs(trend)}%
        </span>
      )}
    </div>
  </div>
);

const formatMetricValue = (value) => {
  return value ? value.toFixed(1) : '0.0';
};

const getPerformanceColor = (value, average) => {
  if (!value || !average) return colors.neutral;
  return value >= average ? colors.success : colors.warning;
};

// Add this helper function at the top level
const generateTimeLabels = (period, count) => {
  const today = new Date();
  const labels = [];

  switch (period) {
    case 'daily':
      for (let i = count - 1; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        labels.push(
          date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        );
      }
      break;
    case 'weekly':
      for (let i = count - 1; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i * 7);
        labels.push(`Week ${count - i}`);
      }
      break;
    case 'monthly':
      for (let i = count - 1; i >= 0; i--) {
        const date = new Date(today);
        date.setMonth(date.getMonth() - i);
        labels.push(
          date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
        );
      }
      break;
    default:
      break;
  }
  return labels;
};

const CollaboratorProfile = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const organizationId = localStorage.getItem('organizationId');
  const { collaboratorProfile, fetchCollaboratorProfile, loading } =
    useCollaboratorStore();
  const [selectedTimePeriod, setSelectedTimePeriod] = useState('daily');

  useEffect(() => {
    if (id && organizationId) {
      fetchCollaboratorProfile(id, organizationId);
    }
  }, [id, organizationId]);

  if (loading || !collaboratorProfile) {
    return (
      <div className="h-screen overflow-hidden">
        <ProfileSkeleton />
      </div>
    );
  }

  const {
    profile,
    comparativeAnalysis,
    historicalData,
    recommendations,
    visualizationData,
  } = collaboratorProfile;

  // Prepare radar chart data for key metrics
  const radarData = [
    {
      metric: 'Performance',
      value: profile.performanceGains,
      average: comparativeAnalysis.organizationAverages.performanceGains,
    },
    {
      metric: 'Code Quality',
      value: profile.refactorQuality,
      average: comparativeAnalysis.organizationAverages.refactorQuality,
    },
    {
      metric: 'Impact',
      value: profile.criticalModuleImpact,
      average: comparativeAnalysis.organizationAverages.criticalModuleImpact,
    },
    {
      metric: 'PR Accuracy',
      value: profile.firstTimeRight,
      average: comparativeAnalysis.organizationAverages.firstTimeRight,
    },
    {
      metric: 'Documentation',
      value: profile.internalDocumentation,
      average: comparativeAnalysis.organizationAverages.internalDocumentation,
    },
  ];

  // Prepare impact scores data
  const impactScores = [
    {
      name: 'Efficiency',
      value: comparativeAnalysis.impactScores.efficiency,
    },
    {
      name: 'Quality',
      value: comparativeAnalysis.impactScores.quality,
    },
    {
      name: 'Business',
      value: comparativeAnalysis.impactScores.business,
    },
    {
      name: 'Collaboration',
      value: comparativeAnalysis.impactScores.collaboration,
    },
  ];

  // Prepare PR history data
  const prHistoryData = historicalData.prHistory.map((pr) => ({
    date: new Date(pr.createdAt).toLocaleDateString(),
    ...pr.metrics,
  }));

  // Prepare monthly trends data
  const monthlyTrendsData = Object.entries(historicalData.trends.monthly).map(
    ([month, data]) => ({
      month,
      ...data,
    })
  );

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-8 py-4 border-b border-whatsapp-gray/20 bg-whatsapp-gray sticky top-0 z-10">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-400 hover:text-white transition-colors bg-whatsapp-secondaryGreen/30 px-4 py-2 rounded-lg hover:bg-whatsapp-secondaryGreen/50"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Collaborators
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-8 py-6 space-y-8 scroll-bar">
        {/* Profile Overview */}
        <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-lg p-6 border border-whatsapp-gray/20 shadow-lg">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <h1 className="text-2xl font-bold text-white mb-2">
                {profile.name}
              </h1>
              {profile.email && (
                <p className="text-gray-400">{profile.email}</p>
              )}
              <div className="flex flex-wrap items-center mt-2 gap-4">
                {profile.githubUsername && (
                  <span className="text-sm text-gray-400 bg-whatsapp-gray/30 px-3 py-1 rounded-full">
                    GitHub: @{profile.githubUsername}
                  </span>
                )}
                {profile.bitbucketUsername && (
                  <span className="text-sm text-gray-400 bg-whatsapp-gray/30 px-3 py-1 rounded-full">
                    Bitbucket: @{profile.bitbucketUsername}
                  </span>
                )}
                <span className="text-sm text-whatsapp-primaryGreen bg-whatsapp-primaryGreen/10 px-3 py-1 rounded-full border border-whatsapp-primaryGreen/20">
                  <GitPullRequest className="w-4 h-4 inline mr-1" />
                  {profile.totalPrCount} PRs
                </span>
              </div>
            </div>
            {profile.badges && profile.badges.length > 0 && (
              <div className="flex flex-wrap gap-4">
                {profile.badges.map((badge) => (
                  <div
                    key={badge.id}
                    className="flex flex-col items-center p-4 bg-whatsapp-secondaryGreen/20 rounded-lg border border-whatsapp-secondaryGreen/30 hover:bg-whatsapp-secondaryGreen/30 transition-all duration-200"
                  >
                    <Award className="w-6 h-6 text-whatsapp-primaryGreen mb-2" />
                    <span className="text-sm font-medium text-white text-center">
                      {badge.name}
                    </span>
                    <span className="text-xs text-gray-400 mt-1">
                      {new Date(badge.earnedAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Impact Scores */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {impactScores.map((score) => (
            <MetricCard
              key={score.name}
              icon={
                score.name === 'Efficiency'
                  ? Brain
                  : score.name === 'Quality'
                  ? Shield
                  : score.name === 'Business'
                  ? Target
                  : Heart
              }
              title={`${score.name} Score`}
              value={formatMetricValue(score.value)}
              color={getPerformanceColor(score.value, 50)} // Using 50 as benchmark
            />
          ))}
        </div>

        {/* Performance Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Radar Chart */}
          <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-lg p-6 border border-whatsapp-gray/20 shadow-lg">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-whatsapp-primaryGreen" />
              Performance Metrics vs Team Average
            </h2>
            <ResponsiveContainer width="100%" height={400}>
              <RadarChart data={radarData}>
                <PolarGrid stroke={colors.background.light} />
                <PolarAngleAxis
                  dataKey="metric"
                  stroke={colors.neutral}
                  tick={{ fill: colors.neutral, fontSize: 12 }}
                />
                <PolarRadiusAxis
                  stroke={colors.background.light}
                  tick={{ fill: colors.neutral }}
                />
                <Radar
                  name="Collaborator Score"
                  dataKey="value"
                  stroke={colors.chart.green[2]}
                  fill={colors.chart.green[2]}
                  fillOpacity={0.5}
                />
                <Radar
                  name="Team Average"
                  dataKey="average"
                  stroke={colors.chart.blue[2]}
                  fill={colors.chart.blue[2]}
                  fillOpacity={0.3}
                />
                <Legend
                  formatter={(value) => (
                    <span style={{ color: colors.neutral }}>{value}</span>
                  )}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: colors.background.dark,
                    border: `1px solid ${colors.background.light}`,
                    borderRadius: '8px',
                    color: colors.neutral,
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Monthly Activity */}
          <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-lg p-6 border border-whatsapp-gray/20 shadow-lg">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <LineChart className="w-5 h-5 text-whatsapp-primaryGreen" />
              Monthly Trends
            </h2>
            <ResponsiveContainer width="100%" height={400}>
              <RechartsLineChart data={monthlyTrendsData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={colors.background.light}
                />
                <XAxis
                  dataKey="month"
                  stroke={colors.neutral}
                  tick={{ fill: colors.neutral, fontSize: 12 }}
                />
                <YAxis
                  stroke={colors.neutral}
                  tick={{ fill: colors.neutral, fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: colors.background.dark,
                    border: `1px solid ${colors.background.light}`,
                    borderRadius: '8px',
                    color: colors.neutral,
                  }}
                />
                <Legend
                  formatter={(value) => (
                    <span style={{ color: colors.neutral }}>{value}</span>
                  )}
                />
                <Line
                  type="monotone"
                  dataKey="performanceScore"
                  name="Performance"
                  stroke={colors.chart.green[2]}
                  strokeWidth={3}
                  dot={{ fill: colors.chart.green[2], strokeWidth: 2 }}
                  activeDot={{ r: 8 }}
                />
                <Line
                  type="monotone"
                  dataKey="qualityScore"
                  name="Quality"
                  stroke={colors.chart.blue[2]}
                  strokeWidth={3}
                  dot={{ fill: colors.chart.blue[2], strokeWidth: 2 }}
                  activeDot={{ r: 8 }}
                />
                <Line
                  type="monotone"
                  dataKey="impactScore"
                  name="Impact"
                  stroke={colors.chart.orange[2]}
                  strokeWidth={3}
                  dot={{ fill: colors.chart.orange[2], strokeWidth: 2 }}
                  activeDot={{ r: 8 }}
                />
              </RechartsLineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Advanced Metrics */}
        <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-lg p-6 border border-whatsapp-gray/20 shadow-lg">
          <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <LineChart className="w-5 h-5 text-whatsapp-primaryGreen" />
            Advanced Metrics & Insights
          </h2>
          <AdvancedMetrics data={collaboratorProfile} />
        </div>

        {/* Repository Impact */}
        {historicalData.repoContributions.length > 0 && (
          <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-lg p-6 border border-whatsapp-gray/20 shadow-lg">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Code className="w-5 h-5 text-whatsapp-primaryGreen" />
              Repository Impact
            </h2>
            <div className="space-y-6">
              {historicalData.repoContributions.map((repo) => (
                <div key={repo.repositoryId} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-white font-medium">
                      {repo.repositoryName}
                    </h3>
                    <span className="text-sm text-whatsapp-primaryGreen">
                      {repo.totalPRs} PRs
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {repo.impactedModules.slice(0, 3).map((module, index) => (
                      <div
                        key={index}
                        className="p-4 bg-whatsapp-secondaryGreen/20 rounded-lg border border-whatsapp-secondaryGreen/30"
                      >
                        <h4 className="text-white font-medium mb-2">
                          {module.flowName}
                        </h4>
                        <p className="text-sm text-gray-400 mb-2">
                          {module.description}
                        </p>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-xs px-2 py-1 rounded-full ${
                              module.breakageStatus === 'WILL_BREAK'
                                ? 'bg-red-900/20 text-red-400 border-red-700/30'
                                : module.breakageStatus === 'MIGHT_BREAK'
                                ? 'bg-amber-900/20 text-amber-400 border-amber-700/30'
                                : 'bg-emerald-900/20 text-emerald-400 border-emerald-700/30'
                            } border`}
                          >
                            {module.breakageStatus.replace('_', ' ')}
                          </span>
                          <span
                            className={`text-xs px-2 py-1 rounded-full ${
                              module.impactSeverity === 'HIGH'
                                ? 'bg-red-900/20 text-red-400 border-red-700/30'
                                : module.impactSeverity === 'MEDIUM'
                                ? 'bg-amber-900/20 text-amber-400 border-amber-700/30'
                                : 'bg-emerald-900/20 text-emerald-400 border-emerald-700/30'
                            } border`}
                          >
                            {module.impactSeverity}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CollaboratorProfile;
