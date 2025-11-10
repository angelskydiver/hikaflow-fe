import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  GitMerge,
  MessageSquare,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getTeamWeeklyReport, listWeeklyReports } from '../../service/reports';
import { useOrganizationStore } from '../../store/organization';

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

const TeamActivityDetail = () => {
  const { teamId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { organizationId } = useOrganizationStore();
  const [teamName, setTeamName] = useState(location.state?.teamName || 'Team');
  const [teamReport, setTeamReport] = useState(null);
  const [reportHistory, setReportHistory] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingReport, setLoadingReport] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (teamId && organizationId) {
      fetchReportHistory();
    }
  }, [teamId, organizationId]);

  const fetchReportHistory = async () => {
    if (!teamId || !organizationId) return;

    try {
      setLoadingHistory(true);
      // Get list of available reports
      const response = await listWeeklyReports({
        organizationId,
        reportType: 'TEAM',
        teamId,
      });

      if (response && response.data) {
        const history = Array.isArray(response.data)
          ? response.data
          : response.data.reports || [];
        setReportHistory(history);
      }
    } catch (err) {
      console.error('Error fetching report history:', err);
      setError('Failed to load report list');
    } finally {
      setLoadingHistory(false);
      setLoading(false);
    }
  };

  const loadReport = async (report) => {
    if (!organizationId) return;

    try {
      setLoadingReport(true);
      setError(null);
      const response = await getTeamWeeklyReport(teamId, {
        organizationId,
        startDate: new Date(report.periodStart).toISOString(),
      });

      if (response && response.data) {
        setTeamReport(response.data);
        setSelectedPeriod(report);
        setShowModal(true);
      }
    } catch (err) {
      console.error('Error loading report:', err);
      setError('Failed to load report');
    } finally {
      setLoadingReport(false);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setTeamReport(null);
    setSelectedPeriod(null);
  };

  const formatDateRange = (start, end) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    return `${startDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })} - ${endDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })}`;
  };

  const formatFullDateRange = (start, end) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    return `${startDate.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })} - ${endDate.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })}`;
  };

  if (loading || loadingHistory) {
    return (
      <div className="min-h-screen bg-whatsapp-gray p-6">
        <div className="max-w-7xl mx-auto">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-whatsapp-primaryGreen mb-6 hover:opacity-80 transition-opacity"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Back</span>
          </button>
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-whatsapp-primaryGreen mx-auto mb-4"></div>
              <p className="text-gray-400">Loading reports...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const renderReportModal = () => {
    if (!teamReport) return null;

    const summary = teamReport.summary || {};
    const teamHealth = teamReport.teamHealth || {};
    const contributors = teamReport.contributors || [];

    // Prepare chart data
    const commitsChartData = [
      {
        name: 'Total',
        value: summary.totalCommits || 0,
        label: 'Total Commits',
      },
      {
        name: 'Merged',
        value:
          contributors.reduce(
            (sum, c) => sum + (c.metrics?.commits?.merged || 0),
            0
          ) || 0,
        label: 'Merged',
      },
    ];

    const contributorCommitsData = contributors
      .map((c) => ({
        name: c.contributor?.name || 'Unknown',
        commits: c.metrics?.commits?.total || 0,
        prs: c.metrics?.pullRequests?.merged || 0,
        issues: c.metrics?.issues?.fixed || 0,
      }))
      .sort((a, b) => b.commits - a.commits)
      .slice(0, 10);

    const modulesData = (summary.modulesCovered || [])
      .slice(0, 8)
      .map((module, idx) => ({
        name: module.length > 20 ? module.substring(0, 20) + '...' : module,
        fullName: module,
        value: 1,
      }));

    const healthData = [
      { name: 'Velocity', value: teamHealth.velocity || 0 },
      { name: 'Backlog', value: teamHealth.backlog || 0 },
      {
        name: 'Quality Score',
        value:
          teamHealth.quality === 'excellent'
            ? 100
            : teamHealth.quality === 'good'
            ? 70
            : 40,
      },
    ];

    return (
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="flex items-center justify-center min-h-screen p-4 bg-black/50 backdrop-blur-sm">
          <div className="relative bg-whatsapp-gray rounded-xl w-full max-w-7xl max-h-[90vh] overflow-y-auto border border-whatsapp-gray/30">
            {/* Modal Header */}
            <div className="sticky top-0 bg-whatsapp-gray/95 backdrop-blur-sm border-b border-whatsapp-gray/30 p-6 flex items-center justify-between z-10">
              <div>
                <h2 className="text-2xl font-bold text-white">{teamName}</h2>
                <p className="text-gray-400 mt-1">
                  {selectedPeriod
                    ? formatFullDateRange(
                        selectedPeriod.periodStart,
                        selectedPeriod.periodEnd
                      )
                    : 'Weekly Activity Report'}
                </p>
              </div>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6">
              {loadingReport ? (
                <div className="flex items-center justify-center h-64">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-whatsapp-primaryGreen mx-auto mb-4"></div>
                    <p className="text-gray-400">Loading report details...</p>
                  </div>
                </div>
              ) : (
                <>
                  {/* Key Metrics Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-xl p-6 border border-whatsapp-gray/30">
                      <div className="flex items-center justify-between mb-4">
                        <div className="bg-whatsapp-primaryGreen/20 p-3 rounded-lg">
                          <GitMerge className="h-6 w-6 text-whatsapp-primaryGreen" />
                        </div>
                      </div>
                      <div className="text-3xl font-bold text-white mb-1">
                        {summary.totalCommits || 0}
                      </div>
                      <div className="text-sm text-gray-400">Total Commits</div>
                    </div>

                    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-xl p-6 border border-whatsapp-gray/30">
                      <div className="flex items-center justify-between mb-4">
                        <div className="bg-blue-500/20 p-3 rounded-lg">
                          <CheckCircle2 className="h-6 w-6 text-blue-400" />
                        </div>
                      </div>
                      <div className="text-3xl font-bold text-white mb-1">
                        {summary.totalPRsMerged || 0}
                      </div>
                      <div className="text-sm text-gray-400">PRs Merged</div>
                    </div>

                    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-xl p-6 border border-whatsapp-gray/30">
                      <div className="flex items-center justify-between mb-4">
                        <div className="bg-green-500/20 p-3 rounded-lg">
                          <MessageSquare className="h-6 w-6 text-green-400" />
                        </div>
                      </div>
                      <div className="text-3xl font-bold text-white mb-1">
                        {summary.totalIssuesFixed || 0}
                      </div>
                      <div className="text-sm text-gray-400">Issues Fixed</div>
                    </div>

                    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-xl p-6 border border-whatsapp-gray/30">
                      <div className="flex items-center justify-between mb-4">
                        <div className="bg-orange-500/20 p-3 rounded-lg">
                          <TrendingUp className="h-6 w-6 text-orange-400" />
                        </div>
                      </div>
                      <div className="text-3xl font-bold text-white mb-1">
                        {teamHealth.velocity || 0}
                      </div>
                      <div className="text-sm text-gray-400">Velocity</div>
                    </div>
                  </div>

                  {/* Charts Row 1 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Contributor Performance */}
                    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-xl p-6 border border-whatsapp-gray/30">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
                          <Users className="h-5 w-5 text-whatsapp-primaryGreen" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-white">
                            Contributor Performance
                          </h3>
                          <p className="text-sm text-gray-400 mt-1">
                            Top contributors by commits
                          </p>
                        </div>
                      </div>
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={contributorCommitsData}>
                            <CartesianGrid
                              strokeDasharray="3 3"
                              stroke={CHART_COLORS.grid}
                            />
                            <XAxis dataKey="name" stroke={CHART_COLORS.text} />
                            <YAxis stroke={CHART_COLORS.text} />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: CHART_COLORS.secondary,
                                border: `1px solid ${CHART_COLORS.grid}`,
                                borderRadius: '8px',
                              }}
                            />
                            <Legend />
                            <Bar
                              dataKey="commits"
                              fill={CHART_COLORS.primary}
                            />
                            <Bar dataKey="prs" fill={CHART_COLORS.accent2} />
                            <Bar dataKey="issues" fill={CHART_COLORS.accent1} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Team Health Metrics */}
                    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-xl p-6 border border-whatsapp-gray/30">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
                          <BarChart3 className="h-5 w-5 text-whatsapp-primaryGreen" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-white">
                            Team Health Metrics
                          </h3>
                          <p className="text-sm text-gray-400 mt-1">
                            Key performance indicators
                          </p>
                        </div>
                      </div>
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={healthData}>
                            <CartesianGrid
                              strokeDasharray="3 3"
                              stroke={CHART_COLORS.grid}
                            />
                            <XAxis dataKey="name" stroke={CHART_COLORS.text} />
                            <YAxis stroke={CHART_COLORS.text} />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: CHART_COLORS.secondary,
                                border: `1px solid ${CHART_COLORS.grid}`,
                                borderRadius: '8px',
                              }}
                            />
                            <Bar dataKey="value" fill={CHART_COLORS.primary} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>

                  {/* Charts Row 2 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Commits Distribution */}
                    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-xl p-6 border border-whatsapp-gray/30">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
                          <GitMerge className="h-5 w-5 text-whatsapp-primaryGreen" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-white">
                            Commits Distribution
                          </h3>
                          <p className="text-sm text-gray-400 mt-1">
                            Total vs Merged commits
                          </p>
                        </div>
                      </div>
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={commitsChartData}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={({ name, value }) => `${name}: ${value}`}
                              outerRadius={80}
                              fill="#8884d8"
                              dataKey="value"
                            >
                              {commitsChartData.map((entry, index) => (
                                <Cell
                                  key={`cell-${index}`}
                                  fill={
                                    index === 0
                                      ? CHART_COLORS.primary
                                      : CHART_COLORS.accent2
                                  }
                                />
                              ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Modules Worked On */}
                    {modulesData.length > 0 && (
                      <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-xl p-6 border border-whatsapp-gray/30">
                        <div className="flex items-center gap-3 mb-6">
                          <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
                            <BarChart3 className="h-5 w-5 text-whatsapp-primaryGreen" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-white">
                              Modules Worked On
                            </h3>
                            <p className="text-sm text-gray-400 mt-1">
                              Top modules this week
                            </p>
                          </div>
                        </div>
                        <div className="space-y-2">
                          {(summary.modulesCovered || [])
                            .slice(0, 8)
                            .map((module, idx) => (
                              <div
                                key={idx}
                                className="flex items-center justify-between p-2 bg-whatsapp-gray/30 rounded-lg"
                              >
                                <span className="text-white text-sm">
                                  {module.length > 30
                                    ? module.substring(0, 30) + '...'
                                    : module}
                                </span>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Insights & Recommendations */}
                  {(teamReport.insights?.length > 0 ||
                    teamReport.recommendations?.length > 0) && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {teamReport.insights?.length > 0 && (
                        <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-xl p-6 border border-whatsapp-gray/30">
                          <h3 className="text-lg font-semibold text-white mb-4">
                            Key Insights
                          </h3>
                          <ul className="space-y-2">
                            {teamReport.insights.map((insight, idx) => (
                              <li
                                key={idx}
                                className="text-gray-300 text-sm flex items-start gap-2"
                              >
                                <span className="text-whatsapp-primaryGreen mt-1">
                                  •
                                </span>
                                <span>{insight}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {teamReport.recommendations?.length > 0 && (
                        <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-xl p-6 border border-whatsapp-gray/30">
                          <h3 className="text-lg font-semibold text-white mb-4">
                            Recommendations
                          </h3>
                          <ul className="space-y-2">
                            {teamReport.recommendations.map((rec, idx) => (
                              <li
                                key={idx}
                                className="text-gray-300 text-sm flex items-start gap-2"
                              >
                                <span className="text-whatsapp-primaryGreen mt-1">
                                  •
                                </span>
                                <span>{rec}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-whatsapp-gray p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-whatsapp-primaryGreen hover:opacity-80 transition-opacity"
            >
              <ArrowLeft className="h-5 w-5" />
              <span>Back</span>
            </button>
            <div>
              <h1 className="text-2xl font-bold text-white">{teamName}</h1>
              <p className="text-gray-400 mt-1">Weekly Activity Reports</p>
            </div>
          </div>
        </div>

        {/* Reports Table */}
        {error && (
          <div className="bg-red-500/20 border border-red-500/30 rounded-xl p-6 text-center">
            <p className="text-red-400">{error}</p>
          </div>
        )}

        {reportHistory.length === 0 && !loadingHistory ? (
          <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-xl p-6 border border-whatsapp-gray/30 text-center">
            <p className="text-gray-400">No reports available for this team.</p>
          </div>
        ) : (
          <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-xl p-6 border border-whatsapp-gray/30">
            <h2 className="text-xl font-semibold text-white mb-6">
              Available Reports
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-whatsapp-gray/30">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                      Period
                    </th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-gray-400">
                      Start Date
                    </th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-gray-400">
                      End Date
                    </th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-gray-400">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {reportHistory.map((report) => (
                    <tr
                      key={report.id}
                      className="border-b border-whatsapp-gray/20 hover:bg-whatsapp-gray/20 transition-colors"
                    >
                      <td className="py-4 px-4">
                        <div className="font-medium text-white">
                          {formatDateRange(
                            report.periodStart,
                            report.periodEnd
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-4 text-center text-gray-300">
                        {new Date(report.periodStart).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-4 text-center text-gray-300">
                        {new Date(report.periodEnd).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-4 text-center">
                        <button
                          onClick={() => loadReport(report)}
                          disabled={loadingReport}
                          className="inline-flex items-center gap-1 px-4 py-2 rounded-md bg-whatsapp-primaryGreen/20 text-whatsapp-primaryGreen hover:bg-whatsapp-primaryGreen/30 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {loadingReport && selectedPeriod?.id === report.id ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-whatsapp-primaryGreen"></div>
                              Loading...
                            </>
                          ) : (
                            <>
                              <BarChart3 className="h-4 w-4" />
                              View Details
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Modal */}
        {showModal && renderReportModal()}
      </div>
    </div>
  );
};

export default TeamActivityDetail;
