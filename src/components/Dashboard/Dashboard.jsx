import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Bug,
  Code,
  GitPullRequestArrow,
  LineChart,
  Lock,
  MessageCircle,
  Shield,
  TrendingUp,
  Users,
} from 'lucide-react';
import React, { useCallback, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  Pie,
  PieChart,
  LineChart as RechartsLineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { IdentifierType } from '../../config/constants/identifier';
import { useOrganizationInsightsStore } from '../../store/organizationInsights';
import { useRepositoryStore } from '../../store/repository';
import CollaboratorTable from '../Collaborators/CollaboratorTable';
import { Header } from '../Header/Header';
import { NoRepoFound } from '../NoRepoFound/NoRepoFound';
import { useAuthStore } from './../../store/auth';

// Chart colors configuration
const CHART_COLORS = {
  primary: '#00A884',
  secondary: '#222E35',
  accent1: '#4CAF50',
  accent2: '#2196F3',
  accent3: '#FF9800',
  accent4: '#E91E63',
  text: '#FFFFFF',
  grid: '#374151',
};

const SEVERITY_COLORS = {
  High: '#ef4444', // Red
  Medium: '#f59e0b', // Amber
  Low: '#10b981', // Emerald
};

export const InfoCard = ({
  title,
  value,
  icon: Icon,
  color = 'emerald',
  description,
}) => {
  // Enhanced color classes with better gradients and styling
  const colorClasses = {
    emerald: {
      gradient: 'from-emerald-500/20 via-emerald-400/10 to-transparent',
      border: 'border-emerald-500/30',
      icon: 'text-emerald-400',
      iconBg: 'bg-emerald-500/20',
      value: 'text-emerald-300',
      glow: 'shadow-emerald-500/20',
    },
    amber: {
      gradient: 'from-amber-500/20 via-amber-400/10 to-transparent',
      border: 'border-amber-500/30',
      icon: 'text-amber-400',
      iconBg: 'bg-amber-500/20',
      value: 'text-amber-300',
      glow: 'shadow-amber-500/20',
    },
    blue: {
      gradient: 'from-blue-500/20 via-blue-400/10 to-transparent',
      border: 'border-blue-500/30',
      icon: 'text-blue-400',
      iconBg: 'bg-blue-500/20',
      value: 'text-blue-300',
      glow: 'shadow-blue-500/20',
    },
    purple: {
      gradient: 'from-purple-500/20 via-purple-400/10 to-transparent',
      border: 'border-purple-500/30',
      icon: 'text-purple-400',
      iconBg: 'bg-purple-500/20',
      value: 'text-purple-300',
      glow: 'shadow-purple-500/20',
    },
    red: {
      gradient: 'from-red-500/20 via-red-400/10 to-transparent',
      border: 'border-red-500/30',
      icon: 'text-red-400',
      iconBg: 'bg-red-500/20',
      value: 'text-red-300',
      glow: 'shadow-red-500/20',
    },
  };

  const theme = colorClasses[color] || colorClasses.emerald;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`relative overflow-hidden rounded-xl p-6 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl ${theme.glow} bg-gradient-to-br ${theme.gradient} backdrop-blur-sm border ${theme.border}`}
      title={description}
    >
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-20 h-20 opacity-10">
        {Icon && <Icon className="w-full h-full" />}
      </div>

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div
            className={`flex items-center justify-center w-12 h-12 rounded-lg ${theme.iconBg}`}
          >
            {Icon && <Icon className={`h-6 w-6 ${theme.icon}`} />}
          </div>
        </div>

        <div className={`text-3xl font-bold mb-2 ${theme.value}`}>
          {value?.toLocaleString() || 0}
        </div>

        <p className="text-gray-300 text-sm font-medium">{title}</p>
      </div>
    </motion.div>
  );
};

const getIcon = (type, severity) => {
  if (type === 'security') {
    switch (severity) {
      case 'critical':
        return Shield;
      case 'high':
        return AlertTriangle;
      default:
        return Lock;
    }
  } else {
    switch (severity) {
      case 'error':
        return Bug;
      case 'warning':
        return AlertTriangle;
      default:
        return Code;
    }
  }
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

  const Icon = getIcon(type, issue.severity);

  return (
    <div className="flex items-center justify-between py-3 border-b border-whatsapp-secondaryGreen">
      <div className="flex items-center">
        <Icon className="h-4 w-4 text-whatsapp-primaryGreen mr-2" />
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

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-whatsapp-secondaryGreen/95 p-4 rounded-lg border border-whatsapp-gray/30 shadow-lg backdrop-blur-sm">
        <p className="text-white font-medium mb-2">{label}</p>
        {payload.map((entry, index) => (
          <p
            key={index}
            className="text-sm"
            style={{ color: entry.color || CHART_COLORS.primary }}
          >
            {entry.name}:{' '}
            {typeof entry.value === 'number'
              ? entry.value.toFixed(1)
              : entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const IssueMetricsChart = ({ data }) => {
  const chartData = Object.entries(data.issueMetrics.bySeverity).map(
    ([severity, count]) => ({
      name: severity,
      value: count,
      color: SEVERITY_COLORS[severity],
    })
  );

  return (
    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-xl p-6 border border-whatsapp-gray/30 h-[100%]">
      <div className="flex items-center gap-3 mb-2">
        <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
          <AlertTriangle className="h-5 w-5 text-whatsapp-primaryGreen" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-white">
            Issues by Severity
          </h3>
          <p className="text-sm text-gray-400 mt-1">
            Distribution of issues across different severity levels
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-col justify-center space-y-4">
          {chartData.map((item) => (
            <div
              key={item.name}
              className="flex items-center justify-between bg-whatsapp-gray/30 p-3 rounded-lg"
            >
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-white">{item.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-white font-semibold">{item.value}</span>
                <span className="text-gray-400 text-sm">
                  ({((item.value / data.issueMetrics.total) * 100).toFixed(1)}%)
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const CodeQualityTrendChart = ({ data }) => {
  const chartData = data.codeQualityTrend
    .map((item) => ({
      date: new Date(item.date),
      displayDate: new Date(item.date).toLocaleDateString(),
      efficiency: item.metrics.codeQuality.efficiency.rate,
      consistency: item.metrics.codeQuality.consistency.rate,
      readability: item.metrics.codeQuality.readability.rate,
      security: item.metrics.securityIssues.codeSecurity.rate,
    }))
    .sort((a, b) => a.date - b.date) // Sort by date ascending
    .map((item) => ({
      ...item,
      date: item.displayDate, // Replace date object with string for display
    }));

  return (
    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-xl p-6 border border-whatsapp-gray/30">
      <div className="flex items-center gap-3 mb-2">
        <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
          <LineChart className="h-5 w-5 text-whatsapp-primaryGreen" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-white">
            Code Quality Metrics
          </h3>
          <p className="text-sm text-gray-400 mt-1">
            Trends in code quality metrics over time:
            <br />
            {/* <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#4CAF50]"></span>
              Efficiency: Code performance and resource usage
            </span>
            <br />
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#2196F3]"></span>
              Consistency: Code style and patterns
            </span>
            <br />
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#FF9800]"></span>
              Readability: Code clarity and documentation
            </span>
            <br />
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#E91E63]"></span>
              Security: Code safety and vulnerability status
            </span> */}
          </p>
        </div>
      </div>
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <RechartsLineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
            <XAxis dataKey="date" stroke={CHART_COLORS.text} />
            <YAxis stroke={CHART_COLORS.text} domain={[0, 10]} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line
              type="monotone"
              dataKey="efficiency"
              name="Efficiency"
              stroke={CHART_COLORS.accent1}
              strokeWidth={2}
            />
            <Line
              type="monotone"
              dataKey="consistency"
              name="Consistency"
              stroke={CHART_COLORS.accent2}
              strokeWidth={2}
            />
            <Line
              type="monotone"
              dataKey="readability"
              name="Readability"
              stroke={CHART_COLORS.accent3}
              strokeWidth={2}
            />
            <Line
              type="monotone"
              dataKey="security"
              name="Security"
              stroke={CHART_COLORS.accent4}
              strokeWidth={2}
            />
          </RechartsLineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

const PRFrequencyChart = ({ data }) => {
  // Create ordered days starting from Monday to Sunday, with today at the end
  const createOrderedChartData = () => {
    const today = new Date();
    const todayDay = today.getDay(); // 0 = Sunday, 1 = Monday, etc.

    // Days in order: Monday = 1, Tuesday = 2, ..., Sunday = 0
    const dayOrder = [1, 2, 3, 4, 5, 6, 0]; // Monday to Sunday
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    // Calculate the starting point to end with today
    const startIndex = dayOrder.indexOf(todayDay);
    const orderedDays = [
      ...dayOrder.slice(startIndex + 1),
      ...dayOrder.slice(0, startIndex + 1),
    ];

    // Map the data to ordered days
    const prData = data?.repositoryStats?.prFrequency?.last7Days || {};

    return orderedDays.map((dayIndex) => {
      const dayName = dayNames[dayIndex];
      const fullDayName = [
        'Sunday',
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
      ][dayIndex];

      return {
        day: dayName,
        PRs: prData[fullDayName] || 0,
        fullDay: fullDayName,
      };
    });
  };

  const chartData = createOrderedChartData();

  return (
    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-xl p-6 border border-whatsapp-gray/30">
      <div className="flex items-center gap-3 mb-2">
        <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
          <GitPullRequestArrow className="h-5 w-5 text-whatsapp-primaryGreen" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-white">PR Frequency</h3>
          <p className="text-sm text-gray-400 mt-1">
            Number of pull requests created per day over the last week
            <br />
            Daily Average:{' '}
            {data.repositoryStats.prFrequency.dailyAverage.toFixed(1)} PRs
          </p>
        </div>
      </div>
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
            <XAxis dataKey="day" stroke={CHART_COLORS.text} />
            <YAxis stroke={CHART_COLORS.text} />
            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-whatsapp-secondaryGreen/95 p-4 rounded-lg border border-whatsapp-gray/30 shadow-lg backdrop-blur-sm">
                      <p className="text-white font-medium mb-2">
                        {data.fullDay}
                      </p>
                      <p
                        className="text-sm"
                        style={{ color: CHART_COLORS.primary }}
                      >
                        PRs: {data.PRs}
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar
              dataKey="PRs"
              fill={CHART_COLORS.primary}
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

const UsageTrendChart = ({ data }) => {
  const chartData = Object.entries(data.issueMetrics.trend).map(
    ([date, value]) => ({
      date: new Date(date).toLocaleDateString(),
      value: value,
    })
  );

  return (
    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-xl p-6 border border-whatsapp-gray/30">
      <div className="flex items-center gap-3 mb-2">
        <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
          <TrendingUp className="h-5 w-5 text-whatsapp-primaryGreen" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-white">Issue Trend</h3>
          <p className="text-sm text-gray-400 mt-1">
            Historical trend of issues identified over time, showing patterns in
            code quality and security concerns
          </p>
        </div>
      </div>
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
            <XAxis dataKey="date" stroke={CHART_COLORS.text} />
            <YAxis stroke={CHART_COLORS.text} />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="value"
              stroke={CHART_COLORS.primary}
              fill={`${CHART_COLORS.primary}40`}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

const DashboardSkeleton = () => (
  <div className="grid grid-cols-1 gap-6 mb-6">
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/70 rounded-xl p-6 h-[140px] border border-whatsapp-gray/20 animate-pulse"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="h-12 w-12 rounded-lg bg-whatsapp-primaryGreen/20" />
          </div>
          <div className="h-8 bg-whatsapp-gray/40 rounded w-16 mb-2" />
          <div className="h-4 bg-whatsapp-gray/30 rounded w-24" />
        </div>
      ))}
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {[1, 2, 3, 4].map((i) => (
        <div
          key={`chart-${i}`}
          className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/70 rounded-xl p-6 border border-whatsapp-gray/20 animate-pulse"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-lg bg-whatsapp-primaryGreen/20" />
            <div className="h-6 w-48 bg-whatsapp-gray/20 rounded" />
          </div>
          <div className="h-[300px] bg-whatsapp-gray/10 rounded-lg" />
        </div>
      ))}
    </div>
  </div>
);

const Dashboard = (props) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { registerCred } = useAuthStore();
  let { dashboardStats, fetchRepositoryStats } = useRepositoryStore();
  const { insights, loading, fetchOrganizationInsights } =
    useOrganizationInsightsStore();

  const getOrganizationInsights = useCallback(async () => {
    try {
      const code = searchParams.get('installation_id');
      if (code) {
        const payload = {
          type: IdentifierType.GITHUB,
          value: code,
        };
        await registerCred(payload);
        navigate('/');
      }

      fetchRepositoryStats();

      const organizationId = localStorage.getItem('organizationId');
      if (!organizationId) {
        console.error('No organization ID found');
        return;
      }

      await fetchOrganizationInsights(organizationId);
    } catch (error) {
      console.error('Error fetching organization insights:', error);
    }
  }, [
    fetchOrganizationInsights,
    fetchRepositoryStats,
    navigate,
    registerCred,
    searchParams,
  ]);

  useEffect(() => {
    getOrganizationInsights();
  }, [getOrganizationInsights]);

  const getCardColor = (index) => {
    const colors = ['emerald', 'amber', 'blue', 'purple', 'red'];
    return colors[index % colors.length];
  };

  return (
    <div className="px-3 py-2">
      <div className="h-[56px] flex justify-between items-center">
        <Header />
      </div>

      {loading ? (
        <DashboardSkeleton />
      ) : insights ? (
        <div className="grid grid-cols-1 gap-6 mb-6 max-h-[95vh] overflow-y-auto scroll-bar">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <InfoCard
              title={'Total PRs Assisted'}
              value={dashboardStats?.pullRequests}
              icon={GitPullRequestArrow}
              color={getCardColor(0)}
              description="Number of pull requests across all repositories where AI provided code review assistance and automated analysis."
            />
            <InfoCard
              title={'AI Comments Generated'}
              value={dashboardStats?.comments}
              icon={MessageCircle}
              color={getCardColor(1)}
              description="Total AI-generated comments and suggestions provided during code reviews to help improve code quality."
            />
            <InfoCard
              title={'Code Issues Detected'}
              value={dashboardStats?.codeIssues}
              icon={Bug}
              color={getCardColor(2)}
              description="Code quality issues including complexity problems, code smells, and maintainability concerns found across repositories."
            />
            <InfoCard
              title={'Security Vulnerabilities'}
              value={dashboardStats?.securityIssues}
              icon={Shield}
              color={getCardColor(3)}
              description="Security vulnerabilities and potential threats that could expose applications to attacks or data breaches."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <IssueMetricsChart data={insights} />
            <PRFrequencyChart data={insights} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <CodeQualityTrendChart data={insights} />
            <UsageTrendChart data={insights} />
          </div>

          {/* Collaborator Table Section */}
          <div className="bg-whatsapp-gray rounded-lg p-6 border border-whatsapp-gray/20">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center">
                <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg mr-3">
                  <Users className="h-5 w-5 text-whatsapp-primaryGreen" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    Top Contributors
                  </h2>
                  <p className="text-sm text-gray-400 mt-1">
                    Recent team performance and activity
                  </p>
                </div>
              </div>
            </div>
            <CollaboratorTable compact={true} />
          </div>

          {/* Team Activity Table */}
          {/* {localStorage.getItem('organizationId') && <TeamActivityTable />} */}

          {/* Weekly Reports Section */}
          {/* {localStorage.getItem('organizationId') && (
            <div className="bg-whatsapp-gray rounded-lg p-6 border border-whatsapp-gray/20">
              <TeamReportsSection />
            </div>
          )} */}
        </div>
      ) : (
        <NoRepoFound />
      )}
    </div>
  );
};

Dashboard.propTypes = {};

export { Dashboard };
