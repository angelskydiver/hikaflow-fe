import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  CheckCircle2,
  GitCommit,
  GitPullRequest,
  Lightbulb,
  MessageSquare,
  TrendingUp,
  Users,
} from 'lucide-react';
import React from 'react';

const InsightCard = ({ insights, title, icon: Icon }) => {
  if (!insights || insights.length === 0) return null;

  return (
    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-lg p-5 border border-whatsapp-gray/30">
      <div className="flex items-center gap-3 mb-4">
        {Icon && (
          <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
            <Icon className="h-5 w-5 text-whatsapp-primaryGreen" />
          </div>
        )}
        <h3 className="text-lg font-semibold text-white">{title}</h3>
      </div>
      <div className="space-y-3">
        {insights.map((insight, index) => (
          <div
            key={index}
            className="flex items-start gap-3 p-3 bg-whatsapp-gray/30 rounded-lg border border-whatsapp-secondaryGreen/20"
          >
            <CheckCircle2 className="h-5 w-5 text-whatsapp-primaryGreen mt-0.5 flex-shrink-0" />
            <p className="text-gray-300 text-sm leading-relaxed">{insight}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const SuggestionCard = ({ suggestions }) => {
  if (!suggestions || suggestions.length === 0) return null;

  return (
    <div className="bg-gradient-to-br from-amber-500/20 to-whatsapp-gray/70 rounded-lg p-5 border border-amber-500/30">
      <div className="flex items-center gap-3 mb-4">
        <div className="bg-amber-500/20 p-2 rounded-lg">
          <Lightbulb className="h-5 w-5 text-amber-400" />
        </div>
        <h3 className="text-lg font-semibold text-white">
          Improvement Suggestions
        </h3>
      </div>
      <div className="space-y-3">
        {suggestions.map((suggestion, index) => (
          <div
            key={index}
            className="flex items-start gap-3 p-3 bg-whatsapp-gray/30 rounded-lg border border-amber-500/20"
          >
            <ArrowUpRight className="h-5 w-5 text-amber-400 mt-0.5 flex-shrink-0" />
            <p className="text-gray-300 text-sm leading-relaxed">
              {suggestion}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

const MetricCard = ({
  icon: Icon,
  title,
  value,
  subtitle,
  color = 'emerald',
}) => {
  const colorClasses = {
    emerald: {
      iconBg: 'bg-emerald-500/20',
      iconColor: 'text-emerald-400',
      border: 'border-emerald-500/30',
      value: 'text-emerald-300',
    },
    blue: {
      iconBg: 'bg-blue-500/20',
      iconColor: 'text-blue-400',
      border: 'border-blue-500/30',
      value: 'text-blue-300',
    },
    amber: {
      iconBg: 'bg-amber-500/20',
      iconColor: 'text-amber-400',
      border: 'border-amber-500/30',
      value: 'text-amber-300',
    },
    purple: {
      iconBg: 'bg-purple-500/20',
      iconColor: 'text-purple-400',
      border: 'border-purple-500/30',
      value: 'text-purple-300',
    },
  };

  const theme = colorClasses[color] || colorClasses.emerald;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-lg p-5 border ${theme.border} hover:shadow-lg transition-all`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className={`p-2 rounded-lg ${theme.iconBg}`}>
          {Icon && <Icon className={`h-5 w-5 ${theme.iconColor}`} />}
        </div>
      </div>
      <div className={`text-3xl font-bold mb-1 ${theme.value}`}>
        {typeof value === 'number' ? value.toLocaleString() : value}
      </div>
      <p className="text-gray-300 text-sm font-medium">{title}</p>
      {subtitle && <p className="text-gray-400 text-xs mt-1">{subtitle}</p>}
    </motion.div>
  );
};

export const WeeklyReportCard = ({ report, reportType = 'CONTRIBUTOR' }) => {
  if (!report) {
    return (
      <div className="bg-whatsapp-gray rounded-lg p-6 border border-whatsapp-gray/20 text-center">
        <p className="text-gray-400">No report data available</p>
      </div>
    );
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatPeriod = () => {
    if (report.period) {
      return `${formatDate(report.period.start)} - ${formatDate(
        report.period.end
      )}`;
    }
    return 'N/A';
  };

  const getMetrics = () => {
    if (reportType === 'CONTRIBUTOR' && report.metrics) {
      return report.metrics;
    }
    if (reportType === 'TEAM' && report.summary) {
      return {
        commits: { total: report.summary.totalCommits || 0 },
        issues: { fixed: report.summary.totalIssuesFixed || 0 },
        pullRequests: { merged: report.summary.totalPRsMerged || 0 },
        contributors: { total: report.summary.totalContributors || 0 },
      };
    }
    if (reportType === 'PROJECT' && report.metrics) {
      return {
        commits: { total: report.metrics.totalCommits || 0 },
        issues: {
          fixed: report.metrics.issuesFixed || 0,
          opened: report.metrics.issuesOpened || 0,
          stillOpen: report.metrics.issuesStillOpen || 0,
          closed: report.metrics.issuesClosed || 0,
        },
        pullRequests: {
          created: report.metrics.pullRequests || 0,
          merged: report.metrics.prsMerged || 0,
        },
      };
    }
    if (reportType === 'ORGANIZATION' && report.summary) {
      return {
        teams: { total: report.summary.totalTeams || 0 },
        commits: { total: report.summary.totalCommits || 0 },
        issues: { fixed: report.summary.totalIssuesFixed || 0 },
        pullRequests: { merged: report.summary.totalPRsMerged || 0 },
      };
    }
    return null;
  };

  const metrics = getMetrics();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-lg p-6 border border-whatsapp-gray/20">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">
              Weekly Report
            </h2>
            <p className="text-gray-400 text-sm">Period: {formatPeriod()}</p>
          </div>
          <div className="bg-whatsapp-primaryGreen/20 px-4 py-2 rounded-lg border border-whatsapp-primaryGreen/30">
            <span className="text-whatsapp-primaryGreen font-semibold text-sm">
              {reportType}
            </span>
          </div>
        </div>

        {/* Contributor Info (for contributor reports) */}
        {reportType === 'CONTRIBUTOR' && report.contributor && (
          <div className="flex items-center gap-4 pt-4 border-t border-whatsapp-gray/30">
            <div className="bg-whatsapp-primaryGreen/20 p-3 rounded-lg">
              <Users className="h-6 w-6 text-whatsapp-primaryGreen" />
            </div>
            <div>
              <p className="text-white font-semibold">
                {report.contributor.name}
              </p>
              <div className="flex items-center gap-4 mt-1">
                <span className="text-gray-400 text-sm">
                  {report.contributor.role}
                </span>
                {report.contributor.team && (
                  <span className="text-gray-400 text-sm">
                    • {report.contributor.team}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Team Info (for team reports) */}
        {reportType === 'TEAM' && report.team && (
          <div className="flex items-center gap-4 pt-4 border-t border-whatsapp-gray/30">
            <div className="bg-whatsapp-primaryGreen/20 p-3 rounded-lg">
              <Users className="h-6 w-6 text-whatsapp-primaryGreen" />
            </div>
            <div>
              <p className="text-white font-semibold">{report.team.name}</p>
              <p className="text-gray-400 text-sm mt-1">
                {report.summary?.totalContributors || 0} contributors
              </p>
            </div>
          </div>
        )}

        {/* Organization Info (for organization reports) */}
        {reportType === 'ORGANIZATION' && report.summary && (
          <div className="flex items-center gap-4 pt-4 border-t border-whatsapp-gray/30">
            <div className="bg-whatsapp-primaryGreen/20 p-3 rounded-lg">
              <Users className="h-6 w-6 text-whatsapp-primaryGreen" />
            </div>
            <div>
              <p className="text-white font-semibold">Organization Overview</p>
              <p className="text-gray-400 text-sm mt-1">
                {report.summary?.totalTeams || 0} teams active
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Metrics Grid */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {reportType === 'CONTRIBUTOR' && (
            <>
              <MetricCard
                icon={GitCommit}
                title="Total Commits"
                value={metrics.commits?.total || 0}
                subtitle={`${metrics.commits?.merged || 0} merged`}
                color="emerald"
              />
              <MetricCard
                icon={CheckCircle2}
                title="Issues Fixed"
                value={metrics.issues?.fixed || 0}
                subtitle={`${metrics.issues?.opened || 0} opened`}
                color="blue"
              />
              <MetricCard
                icon={GitPullRequest}
                title="Pull Requests"
                value={metrics.pullRequests?.created || 0}
                subtitle={`${metrics.pullRequests?.merged || 0} merged, ${
                  metrics.pullRequests?.reviewed || 0
                } reviewed`}
                color="amber"
              />
              <MetricCard
                icon={MessageSquare}
                title="Code Quality"
                value={metrics.codeQuality?.commentsAddressed || 0}
                subtitle={`${
                  metrics.codeQuality?.securityFixes || 0
                } security fixes`}
                color="purple"
              />
            </>
          )}

          {reportType === 'TEAM' && (
            <>
              <MetricCard
                icon={Users}
                title="Contributors"
                value={metrics.contributors?.total || 0}
                color="emerald"
              />
              <MetricCard
                icon={GitCommit}
                title="Total Commits"
                value={metrics.commits?.total || 0}
                color="blue"
              />
              <MetricCard
                icon={CheckCircle2}
                title="Issues Fixed"
                value={metrics.issues?.fixed || 0}
                color="amber"
              />
              <MetricCard
                icon={GitPullRequest}
                title="PRs Merged"
                value={metrics.pullRequests?.merged || 0}
                color="purple"
              />
            </>
          )}

          {reportType === 'PROJECT' && (
            <>
              <MetricCard
                icon={GitCommit}
                title="Commits"
                value={metrics.commits?.total || 0}
                color="emerald"
              />
              <MetricCard
                icon={CheckCircle2}
                title="Issues Fixed"
                value={metrics.issues?.fixed || 0}
                subtitle={`${metrics.issues?.opened || 0} open`}
                color="blue"
              />
              <MetricCard
                icon={GitPullRequest}
                title="PRs Created"
                value={metrics.pullRequests?.created || 0}
                subtitle={`${metrics.pullRequests?.merged || 0} merged`}
                color="amber"
              />
              <MetricCard
                icon={TrendingUp}
                title="Activity Score"
                value={
                  (metrics.commits?.total || 0) +
                    (metrics.issues?.fixed || 0) * 2 +
                    (metrics.pullRequests?.merged || 0) * 3 || 0
                }
                color="purple"
              />
            </>
          )}

          {reportType === 'ORGANIZATION' && (
            <>
              <MetricCard
                icon={Users}
                title="Teams"
                value={metrics.teams?.total || 0}
                color="emerald"
              />
              <MetricCard
                icon={GitCommit}
                title="Total Commits"
                value={metrics.commits?.total || 0}
                color="blue"
              />
              <MetricCard
                icon={CheckCircle2}
                title="Issues Fixed"
                value={metrics.issues?.fixed || 0}
                color="amber"
              />
              <MetricCard
                icon={GitPullRequest}
                title="PRs Merged"
                value={metrics.pullRequests?.merged || 0}
                color="purple"
              />
            </>
          )}
        </div>
      )}

      {/* Modules Worked On (for contributor reports) */}
      {reportType === 'CONTRIBUTOR' &&
        report.metrics?.modules?.primary &&
        report.metrics.modules.primary.length > 0 && (
          <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-lg p-5 border border-whatsapp-gray/30">
            <h3 className="text-lg font-semibold text-white mb-4">
              Primary Modules Worked On
            </h3>
            <div className="flex flex-wrap gap-2">
              {report.metrics.modules.primary.map((module, index) => (
                <span
                  key={index}
                  className="px-3 py-1.5 bg-whatsapp-primaryGreen/20 text-whatsapp-primaryGreen rounded-full text-sm border border-whatsapp-primaryGreen/30"
                >
                  {module}
                </span>
              ))}
            </div>
          </div>
        )}

      {/* Insights */}
      {report.insights && report.insights.length > 0 && (
        <InsightCard
          insights={report.insights}
          title="Key Insights"
          icon={TrendingUp}
        />
      )}

      {/* Suggestions */}
      {report.suggestions && report.suggestions.length > 0 && (
        <SuggestionCard suggestions={report.suggestions} />
      )}

      {/* Team Health (for team reports) */}
      {reportType === 'TEAM' && report.teamHealth && (
        <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-lg p-5 border border-whatsapp-gray/30">
          <h3 className="text-lg font-semibold text-white mb-4">Team Health</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-whatsapp-gray/30 rounded-lg border border-whatsapp-secondaryGreen/20">
              <p className="text-gray-400 text-sm mb-1">Velocity</p>
              <p className="text-2xl font-bold text-white">
                {report.teamHealth.velocity || 0}
              </p>
            </div>
            <div className="p-4 bg-whatsapp-gray/30 rounded-lg border border-whatsapp-secondaryGreen/20">
              <p className="text-gray-400 text-sm mb-1">Backlog</p>
              <p className="text-2xl font-bold text-white">
                {report.teamHealth.backlog || 0}
              </p>
            </div>
            <div className="p-4 bg-whatsapp-gray/30 rounded-lg border border-whatsapp-secondaryGreen/20">
              <p className="text-gray-400 text-sm mb-1">Quality</p>
              <p
                className={`text-2xl font-bold capitalize ${
                  report.teamHealth.quality === 'excellent'
                    ? 'text-emerald-400'
                    : report.teamHealth.quality === 'good'
                    ? 'text-blue-400'
                    : 'text-amber-400'
                }`}
              >
                {report.teamHealth.quality || 'N/A'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Top Performers (for team reports) */}
      {reportType === 'TEAM' &&
        report.summary?.topPerformers &&
        report.summary.topPerformers.length > 0 && (
          <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-lg p-5 border border-whatsapp-gray/30">
            <h3 className="text-lg font-semibold text-white mb-4">
              Top Performers
            </h3>
            <div className="flex flex-wrap gap-2">
              {report.summary.topPerformers.map((performer, index) => (
                <span
                  key={index}
                  className="px-3 py-1.5 bg-whatsapp-primaryGreen/20 text-whatsapp-primaryGreen rounded-full text-sm border border-whatsapp-primaryGreen/30"
                >
                  {performer}
                </span>
              ))}
            </div>
          </div>
        )}
    </div>
  );
};

export default WeeklyReportCard;
