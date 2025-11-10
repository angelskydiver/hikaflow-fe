import { formatDistanceToNow } from 'date-fns';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  CheckCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  FileText,
  GitCommit,
  GitMerge,
  Loader,
  MessageSquare,
  Minus,
  Plus,
  Settings,
  TrendingUp,
  User,
  Users,
  X,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useNavigate, useParams } from 'react-router-dom';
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
import {
  getProjectWeeklyReport,
  getWeeklyReportById,
  listWeeklyReports,
} from '../../service/reports';
import { listTeamsByOrganization } from '../../service/team';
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

const ProjectReportsSection = () => {
  const normalizeReportResponse = useCallback(
    (apiResponse, fallbackType = 'PROJECT') => {
      if (!apiResponse) return null;

      const payload =
        apiResponse?.data && typeof apiResponse.data === 'object'
          ? apiResponse.data
          : apiResponse;

      const reportContent =
        payload?.reportData && typeof payload.reportData === 'object'
          ? payload.reportData
          : payload;

      const period =
        reportContent?.period &&
        reportContent.period.start &&
        reportContent.period.end
          ? reportContent.period
          : payload?.periodStart && payload?.periodEnd
          ? {
              start: payload.periodStart,
              end: payload.periodEnd,
            }
          : undefined;

      return {
        ...reportContent,
        period,
        periodStart:
          period?.start ??
          reportContent?.periodStart ??
          payload?.periodStart ??
          null,
        periodEnd:
          period?.end ?? reportContent?.periodEnd ?? payload?.periodEnd ?? null,
        reportType:
          payload?.reportType ?? reportContent?.reportType ?? fallbackType, // Prioritize payload.reportType
        id: payload?.id ?? reportContent?.id ?? null,
      };
    },
    []
  );
  const { id } = useParams();
  const { organizationId } = useOrganizationStore();
  const navigate = useNavigate();
  const [reportHistory, setReportHistory] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingReport, setLoadingReport] = useState(false);
  const [error, setError] = useState(null);
  const [selectedCommit, setSelectedCommit] = useState(null);
  const [showCommitModal, setShowCommitModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [selectedCommitSummary, setSelectedCommitSummary] = useState(null);
  const [hasHierarchy, setHasHierarchy] = useState(true);
  const [checkingHierarchy, setCheckingHierarchy] = useState(true);
  const [reportsPage, setReportsPage] = useState(1);
  const [totalReports, setTotalReports] = useState(0);
  const reportsPerPage = 5;

  const checkHierarchyAndFetchReports = useCallback(
    async (page = 1) => {
      if (!id || !organizationId) return;

      try {
        setLoading(true);
        setCheckingHierarchy(true);
        setError(null);

        // First check if organization has teams (hierarchy indicator)
        try {
          const teamsResponse = await listTeamsByOrganization(organizationId);
          const teams =
            teamsResponse?.data?.teams ||
            teamsResponse?.data ||
            teamsResponse ||
            [];

          // Normalize teams to array format
          let teamsArray = [];
          if (Array.isArray(teams)) {
            teamsArray = teams;
          } else if (teams?.teams && Array.isArray(teams.teams)) {
            teamsArray = teams.teams;
          } else if (teams?.data && Array.isArray(teams.data)) {
            teamsArray = teams.data;
          }

          // If no teams exist, organization hasn't set up hierarchy/teams yet
          if (!teamsArray || teamsArray.length === 0) {
            setHasHierarchy(false);
            setCheckingHierarchy(false);
            setLoading(false);
            return;
          }

          // Calculate skip based on page number
          const skip = (page - 1) * reportsPerPage;

          // Teams exist, try to fetch PROJECT reports only with pagination
          const response = await listWeeklyReports({
            organizationId,
            reportType: 'PROJECT',
            repositoryId: id,
            skip: skip,
            take: reportsPerPage,
          });

          // Handle different response structures
          let history = [];
          let totalCount = 0;

          // Check for new paginated response structure (direct response)
          if (response?.reports && Array.isArray(response.reports)) {
            history = response.reports;
            totalCount = response.total || 0;
          }
          // Check if response is wrapped in data property
          else if (response?.data) {
            // If data has reports array (paginated response wrapped in data)
            if (
              response.data?.reports &&
              Array.isArray(response.data.reports)
            ) {
              history = response.data.reports;
              totalCount = response.data.total || 0;
            }
            // If data is directly an array (old response structure)
            else if (Array.isArray(response.data)) {
              history = response.data;
              totalCount = response.data.length;
            }
          }
          // Check for old response structure (direct array)
          else if (Array.isArray(response)) {
            history = response;
            totalCount = response.length;
          }
          // Check if reports exists at root level
          else if (response?.reports) {
            history = Array.isArray(response.reports) ? response.reports : [];
            totalCount = response.total || history.length;
          }

          // Debug logging if no reports found (helps troubleshoot)
          if (history.length === 0 && response) {
            console.log('No reports found in response. Response structure:', {
              hasReports: !!response.reports,
              hasData: !!response.data,
              isArray: Array.isArray(response),
              responseKeys: Object.keys(response || {}),
              responseSample: JSON.stringify(response).substring(0, 200),
            });
          }

          // No need to filter - backend already filters by repositoryId in the query
          // All reports returned are already for this repository
          // Always replace history when fetching a specific page
          setReportHistory(history);
          setTotalReports(totalCount);
          setHasHierarchy(true);
        } catch (err) {
          console.error('Error checking hierarchy or fetching reports:', err);
          const errorMessage =
            err?.response?.data?.message || err?.message || '';
          const statusCode = err?.response?.status;

          // Check if it's a hierarchy-related error
          if (
            statusCode === 404 ||
            errorMessage.includes('hierarchy') ||
            errorMessage.includes('OrganizationRole') ||
            errorMessage.includes('not found')
          ) {
            // Try to check teams to confirm
            try {
              const teamsResponse = await listTeamsByOrganization(
                organizationId
              );
              const teams =
                teamsResponse?.data?.teams ||
                teamsResponse?.data ||
                teamsResponse ||
                [];

              // Normalize teams to array format
              let teamsArray = [];
              if (Array.isArray(teams)) {
                teamsArray = teams;
              } else if (teams?.teams && Array.isArray(teams.teams)) {
                teamsArray = teams.teams;
              } else if (teams?.data && Array.isArray(teams.data)) {
                teamsArray = teams.data;
              }

              if (!teamsArray || teamsArray.length === 0) {
                setHasHierarchy(false);
              } else {
                // Teams exist, so hierarchy might be OK, just no reports yet
                setHasHierarchy(true);
                setReportHistory([]);
              }
            } catch (teamErr) {
              // Can't check teams, assume no hierarchy
              setHasHierarchy(false);
            }
          } else {
            // Other error, assume hierarchy exists but report fetch failed
            setHasHierarchy(true);
            setError('Failed to load reports list');
          }
        }
      } catch (err) {
        console.error('Error in checkHierarchyAndFetchReports:', err);
        setError('Failed to load reports list');
      } finally {
        setLoading(false);
        setCheckingHierarchy(false);
      }
    },
    [id, organizationId]
  );

  useEffect(() => {
    if (id && organizationId) {
      checkHierarchyAndFetchReports(reportsPage);
    }
  }, [id, organizationId, reportsPage, checkHierarchyAndFetchReports]);

  const handlePreviousReportsPage = () => {
    if (reportsPage > 1) {
      setReportsPage(reportsPage - 1);
    }
  };

  const handleNextReportsPage = () => {
    const totalPages = Math.ceil(totalReports / reportsPerPage);
    if (reportsPage < totalPages) {
      setReportsPage(reportsPage + 1);
    }
  };

  const loadReport = async (report) => {
    if (!organizationId) return;

    try {
      setLoadingReport(true);
      setError(null);
      // Use report ID if available, otherwise fallback to old method
      let response;
      if (report.id) {
        response = await getWeeklyReportById(report.id);
      } else {
        response = await getProjectWeeklyReport(id, {
          organizationId,
          startDate: new Date(report.periodStart).toISOString(),
        });
      }

      const normalizedReport = normalizeReportResponse(response, 'PROJECT');

      if (normalizedReport) {
        setSelectedReport(normalizedReport);
        setShowModal(true);
        setCurrentPage(1); // Reset pagination when loading new report
      }
    } catch (err) {
      console.error('Error loading report:', err);
      setError('Failed to load report');
    } finally {
      setLoadingReport(false);
    }
  };

  const openSummaryModal = (commit) => {
    setSelectedCommitSummary(commit);
    setShowSummaryModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedReport(null);
    setCurrentPage(1);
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

  const formatDuration = (days) => {
    if (days === 1) return '1 day';
    if (days === 7) return '1 week';
    if (days === 14) return '2 weeks';
    if (days === 30) return '1 month';
    return `${days} days`;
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

  const renderReportModal = () => {
    if (!selectedReport) return null;

    // Ensure we're showing PROJECT report, not CONTRIBUTOR report
    const reportType = selectedReport.reportType || 'PROJECT';
    if (reportType !== 'PROJECT') {
      console.warn(
        'Expected PROJECT report but got:',
        reportType,
        selectedReport
      );
    }

    const metrics = selectedReport.metrics || {};
    const insights = selectedReport.insights || [];
    const recommendations = selectedReport.recommendations || [];
    const contributors = selectedReport.contributors || [];
    const moduleActivity = selectedReport.moduleActivity || [];
    const commitAnalysis = selectedReport.commitAnalysis || {};
    const commitList = selectedReport.commitList || [];
    const projectStatus = selectedReport.projectStatus || {};

    // Prepare chart data
    const commitsChartData = [
      {
        name: 'Merged',
        value: metrics.mergedCommits || 0,
        label: 'Merged Commits',
      },
      {
        name: 'Open',
        value:
          metrics.openCommits ||
          (metrics.totalCommits || 0) - (metrics.mergedCommits || 0),
        label: 'Open Commits',
      },
    ];

    const modulesData = (metrics.modules || []).slice(0, 8).map((module) => ({
      name:
        module.name && module.name.length > 20
          ? module.name.substring(0, 20) + '...'
          : module.name || 'Unknown',
      fullName: module.name || 'Unknown',
      commits: module.commits || 0,
    }));

    const issuesChartData = [
      {
        name: 'Fixed',
        value: metrics.issuesFixed || 0,
      },
      {
        name: 'Opened',
        value: metrics.issuesOpened || 0,
      },
    ];

    const prsChartData = [
      {
        name: 'Merged',
        value: metrics.prsMerged || 0,
      },
      {
        name: 'Open',
        value: metrics.prsOpen || 0,
      },
    ];

    return (
      <div className="fixed top-0 inset-0 z-50 overflow-y-auto scroll-bar h-[100vh]">
        <div className="flex items-center justify-center min-h-screen p-4 bg-black/70 backdrop-blur-sm">
          <div className="relative bg-gradient-to-br from-[#222E35] to-[#1c262d] rounded-xl w-full max-w-7xl max-h-[90vh] overflow-y-auto scroll-bar border border-gray-700 shadow-2xl">
            {/* Modal Header */}
            <div className="sticky top-0 bg-gradient-to-r from-[#222E35] to-[#1c262d] backdrop-blur-sm border-b border-gray-700 p-6 flex items-center justify-between z-10">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-whatsapp-primaryGreen/20">
                  <FileText className="h-6 w-6 text-whatsapp-primaryGreen" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">
                    Project Report
                  </h2>
                  <p className="text-gray-400 mt-1 text-sm">
                    {selectedReport.period?.start && selectedReport.period?.end
                      ? formatFullDateRange(
                          selectedReport.period.start,
                          selectedReport.period.end
                        )
                      : 'Weekly Activity Report'}
                  </p>
                </div>
              </div>
              <button
                onClick={closeModal}
                className="p-2 rounded-lg hover:bg-gray-700 text-gray-400 hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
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
                    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-xl p-6 border border-gray-700">
                      <div className="flex items-center justify-between mb-4">
                        <div className="bg-whatsapp-primaryGreen/20 p-3 rounded-lg">
                          <GitMerge className="h-6 w-6 text-whatsapp-primaryGreen" />
                        </div>
                      </div>
                      <div className="text-3xl font-bold text-white mb-1">
                        {metrics.totalCommits || 0}
                      </div>
                      <div className="text-sm text-gray-400">Total Commits</div>
                    </div>

                    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-xl p-6 border border-gray-700">
                      <div className="flex items-center justify-between mb-4">
                        <div className="bg-blue-500/20 p-3 rounded-lg">
                          <CheckCircle2 className="h-6 w-6 text-blue-400" />
                        </div>
                      </div>
                      <div className="text-3xl font-bold text-white mb-1">
                        {metrics.pullRequests || 0}
                      </div>
                      <div className="text-sm text-gray-400">Pull Requests</div>
                    </div>

                    {/* <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-xl p-6 border border-gray-700">
                      <div className="flex items-center justify-between mb-4">
                        <div className="bg-green-500/20 p-3 rounded-lg">
                          <MessageSquare className="h-6 w-6 text-green-400" />
                        </div>
                      </div>
                      <div className="text-3xl font-bold text-white mb-1">
                        {metrics.issuesFixed || 0}
                      </div>
                      <div className="text-sm text-gray-400">Issues Fixed</div>
                    </div> */}

                    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-xl p-6 border border-gray-700">
                      <div className="flex items-center justify-between mb-4">
                        <div className="bg-orange-500/20 p-3 rounded-lg">
                          <TrendingUp className="h-6 w-6 text-orange-400" />
                        </div>
                      </div>
                      <div className="text-3xl font-bold text-white mb-1">
                        {selectedReport?.metrics?.issuesOpened || 0}
                      </div>
                      <div className="text-sm text-gray-400">
                        Issues Opened (This Week)
                      </div>
                    </div>

                    {/* <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-xl p-6 border border-gray-700">
                      <div className="flex items-center justify-between mb-4">
                        <div className="bg-yellow-500/20 p-3 rounded-lg">
                          <MessageSquare className="h-6 w-6 text-yellow-400" />
                        </div>
                      </div>
                      <div className="text-3xl font-bold text-white mb-1">
                        {selectedReport?.metrics?.issuesStillOpen || 0}
                      </div>
                      <div className="text-sm text-gray-400">Issues Still Open</div>
                    </div> */}

                    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-xl p-6 border border-gray-700">
                      <div className="flex items-center justify-between mb-4">
                        <div className="bg-purple-500/20 p-3 rounded-lg">
                          <CheckCircle2 className="h-6 w-6 text-purple-400" />
                        </div>
                      </div>
                      <div className="text-3xl font-bold text-white mb-1">
                        {selectedReport?.metrics?.issuesClosed || 0}
                      </div>
                      <div className="text-sm text-gray-400">
                        Issues Closed (This Week)
                      </div>
                    </div>
                  </div>

                  {/* Charts Row 1 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Commits Distribution */}
                    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-xl p-6 border border-gray-700">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
                          <GitMerge className="h-5 w-5 text-whatsapp-primaryGreen" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-white">
                            Commits Distribution
                          </h3>
                          <p className="text-sm text-gray-400 mt-1">
                            Open vs Merged commits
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
                              labelLine={true}
                              label={(entry) => {
                                const { name, value, percent } = entry;
                                return `${name}: ${value} (${(
                                  percent * 100
                                ).toFixed(0)}%)`;
                              }}
                              outerRadius={100}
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

                    {/* PRs Chart */}
                    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-xl p-6 border border-gray-700">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
                          <CheckCircle2 className="h-5 w-5 text-whatsapp-primaryGreen" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-white">
                            Pull Requests
                          </h3>
                          <p className="text-sm text-gray-400 mt-1">
                            Open vs Merged
                          </p>
                        </div>
                      </div>
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={prsChartData}>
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

                  {/* Project Status Analysis */}
                  {projectStatus.status && (
                    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-xl p-6 border border-gray-700">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
                          <TrendingUp className="h-5 w-5 text-whatsapp-primaryGreen" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-white">
                            Project Status
                          </h3>
                          <p className="text-sm text-gray-400 mt-1">
                            AI-generated analysis of project activity
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div className="bg-whatsapp-gray/30 rounded-lg p-4 border border-gray-700">
                          <h4 className="text-sm font-medium text-gray-400 mb-2">
                            Status
                          </h4>
                          <p className="text-white font-semibold capitalize">
                            {projectStatus.status}
                          </p>
                        </div>
                        {projectStatus.mainFeatures?.length > 0 && (
                          <div className="bg-whatsapp-gray/30 rounded-lg p-4 border border-gray-700">
                            <h4 className="text-sm font-medium text-gray-400 mb-2">
                              Main Features
                            </h4>
                            <div className="flex flex-wrap gap-1">
                              {projectStatus.mainFeatures
                                .slice(0, 3)
                                .map((feature, idx) => (
                                  <span
                                    key={idx}
                                    className="px-2 py-1 bg-whatsapp-primaryGreen/20 text-whatsapp-primaryGreen rounded text-xs"
                                  >
                                    {feature}
                                  </span>
                                ))}
                            </div>
                          </div>
                        )}
                        {projectStatus.modules?.length > 0 && (
                          <div className="bg-whatsapp-gray/30 rounded-lg p-4 border border-gray-700">
                            <h4 className="text-sm font-medium text-gray-400 mb-2">
                              Active Modules
                            </h4>
                            <div className="flex flex-wrap gap-1">
                              {projectStatus.modules
                                .slice(0, 3)
                                .map((module, idx) => (
                                  <span
                                    key={idx}
                                    className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded text-xs"
                                  >
                                    {module}
                                  </span>
                                ))}
                            </div>
                          </div>
                        )}
                      </div>
                      {projectStatus.summary && (
                        <div className="bg-whatsapp-gray/30 rounded-lg p-4 border border-gray-700">
                          <p className="text-gray-300 text-sm leading-relaxed">
                            {projectStatus.summary}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Charts Row 2 - Issues and Contributor Activity Side by Side */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Issues Chart */}
                    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-xl p-6 border border-gray-700">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
                          <MessageSquare className="h-5 w-5 text-whatsapp-primaryGreen" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-white">
                            Issues Status
                          </h3>
                          <p className="text-sm text-gray-400 mt-1">
                            Fixed vs Opened
                          </p>
                        </div>
                      </div>
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={issuesChartData}
                              cx="50%"
                              cy="50%"
                              labelLine={true}
                              label={(entry) => {
                                const { name, value, percent } = entry;
                                return `${name}: ${value} (${(
                                  percent * 100
                                ).toFixed(0)}%)`;
                              }}
                              outerRadius={100}
                              fill="#8884d8"
                              dataKey="value"
                            >
                              {issuesChartData.map((entry, index) => (
                                <Cell
                                  key={`cell-${index}`}
                                  fill={
                                    index === 0
                                      ? CHART_COLORS.accent1
                                      : CHART_COLORS.accent3
                                  }
                                />
                              ))}
                            </Pie>
                            <Tooltip
                              contentStyle={{
                                backgroundColor: CHART_COLORS.secondary,
                                border: `1px solid ${CHART_COLORS.grid}`,
                                borderRadius: '8px',
                              }}
                            />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Contributor Activity */}
                    {contributors.length > 0 && (
                      <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-xl p-6 border border-gray-700">
                        <div className="flex items-center gap-3 mb-6">
                          <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
                            <Users className="h-5 w-5 text-whatsapp-primaryGreen" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-white">
                              Contributor Activity & Module Focus
                            </h3>
                            <p className="text-sm text-gray-400 mt-1">
                              What each contributor worked on - modules they
                              contributed to
                            </p>
                          </div>
                        </div>
                        <div className="overflow-x-auto max-h-[400px]">
                          <table className="w-full">
                            <thead className="sticky top-0 bg-whatsapp-gray/50">
                              <tr className="border-b border-whatsapp-gray/30">
                                <th className="text-left py-2 px-3 text-xs font-medium text-gray-400">
                                  Contributor
                                </th>
                                <th className="text-center py-2 px-3 text-xs font-medium text-gray-400">
                                  Total Commits
                                </th>
                                <th className="text-center py-2 px-3 text-xs font-medium text-gray-400">
                                  Merged
                                </th>
                                <th className="text-center py-2 px-3 text-xs font-medium text-gray-400">
                                  Open
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {contributors
                                .slice(0, 8)
                                .map((contributor, idx) => (
                                  <tr
                                    key={idx}
                                    className="border-b border-whatsapp-gray/20 hover:bg-whatsapp-gray/20 transition-colors"
                                  >
                                    <td className="py-2 px-3">
                                      <div className="font-medium text-white text-xs">
                                        {contributor.contributor?.name ||
                                          'Unknown'}
                                      </div>
                                    </td>
                                    <td className="py-2 px-3 text-center text-gray-300 text-xs">
                                      {contributor.metrics?.commits?.total || 0}
                                    </td>
                                    <td className="py-2 px-3 text-center text-gray-300 text-xs">
                                      <span className="text-green-400">
                                        {contributor.metrics?.commits?.merged ||
                                          0}
                                      </span>
                                    </td>
                                    <td className="py-2 px-3 text-center text-gray-300 text-xs">
                                      <span className="text-orange-400">
                                        {(contributor.metrics?.commits?.total ||
                                          0) -
                                          (contributor.metrics?.commits
                                            ?.merged || 0)}
                                      </span>
                                    </td>
                                  </tr>
                                ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Insights & Recommendations */}
                  {(insights.length > 0 || recommendations.length > 0) && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {insights.length > 0 && (
                        <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-xl p-6 border border-gray-700">
                          <h3 className="text-lg font-semibold text-white mb-4">
                            Key Insights
                          </h3>
                          <ul className="space-y-2">
                            {insights.map((insight, idx) => (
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

                      {recommendations.length > 0 && (
                        <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-xl p-6 border border-gray-700">
                          <h3 className="text-lg font-semibold text-white mb-4">
                            Recommendations
                          </h3>
                          <ul className="space-y-2">
                            {recommendations.map((rec, idx) => (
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

                  {/* Commits Table - Same as Commits Tab */}
                  {commitList && commitList.length > 0 && (
                    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-xl p-6 border border-gray-700">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
                          <GitMerge className="h-5 w-5 text-whatsapp-primaryGreen" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-white">
                            Commits
                          </h3>
                          <p className="text-sm text-gray-400 mt-1">
                            Complete list of commits during this period (
                            {commitList.length} total)
                          </p>
                        </div>
                      </div>

                      <div className="bg-whatsapp-gray rounded-lg border border-whatsapp-secondaryGreen overflow-hidden">
                        {/* Table Header */}
                        <div className="bg-whatsapp-secondaryGreen border-b border-whatsapp-secondaryGreen">
                          <div className="grid grid-cols-12 gap-4 px-4 py-3 text-sm font-medium text-white">
                            <div className="col-span-2">Commit</div>
                            <div className="col-span-4">Message</div>
                            <div className="col-span-2">Author</div>
                            <div className="col-span-2">Date</div>
                            <div className="col-span-1">Changes</div>
                            <div className="col-span-1">Action</div>
                          </div>
                        </div>

                        {/* Table Body */}
                        <div className="divide-y divide-whatsapp-secondaryGreen/30">
                          {commitList
                            .slice(
                              (currentPage - 1) * itemsPerPage,
                              currentPage * itemsPerPage
                            )
                            .map((commit, index) => (
                              <motion.div
                                key={commit.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className="grid grid-cols-12 gap-4 px-4 py-3 hover:bg-whatsapp-secondaryGreen/20 transition-all duration-200 group"
                              >
                                {/* Commit ID + Status */}
                                <div className="col-span-2 flex items-center gap-2">
                                  <div className="flex items-center gap-2">
                                    <GitCommit className="h-4 w-4 text-whatsapp-primaryGreen" />
                                    <code className="text-whatsapp-primaryGreen font-mono text-xs bg-whatsapp-secondaryGreen/50 px-2 py-1 rounded">
                                      {commit.commitId?.substring(0, 8)}
                                    </code>
                                  </div>
                                  <div className="flex items-center">
                                    {commit.isMerged ? (
                                      <div className="flex items-center gap-1 text-green-400">
                                        <CheckCircle className="h-3 w-3" />
                                        <span className="text-xs font-medium">
                                          Merged
                                        </span>
                                      </div>
                                    ) : (
                                      <div className="flex items-center gap-1 text-yellow-400">
                                        <Clock className="h-3 w-3" />
                                        <span className="text-xs font-medium">
                                          Pending
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                </div>

                                {/* Commit Message */}
                                <div className="col-span-4">
                                  <p className="text-white font-medium text-sm line-clamp-2 group-hover:text-whatsapp-primaryGreen transition-colors">
                                    {commit.commitMessage}
                                  </p>
                                </div>

                                {/* Author */}
                                <div className="col-span-2 flex items-center gap-2">
                                  <User className="h-4 w-4 text-whatsapp-disabledGray" />
                                  <span className="text-whatsapp-disabledGray text-sm truncate">
                                    {commit.committer}
                                  </span>
                                </div>

                                {/* Date */}
                                <div className="col-span-2 flex items-center gap-2">
                                  <Calendar className="h-4 w-4 text-whatsapp-disabledGray" />
                                  <span className="text-whatsapp-disabledGray text-sm">
                                    {formatDistanceToNow(
                                      new Date(commit.createdAt),
                                      {
                                        addSuffix: true,
                                      }
                                    )}
                                  </span>
                                </div>

                                {/* Changes */}
                                <div className="col-span-1 flex items-center gap-1">
                                  <div className="flex flex-col items-center gap-1 text-xs">
                                    <div className="flex items-center gap-1">
                                      <Plus className="h-3 w-3 text-green-400" />
                                      <span className="text-green-400">
                                        {commit.additions || 0}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <Minus className="h-3 w-3 text-red-400" />
                                      <span className="text-red-400">
                                        {commit.deletions || 0}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-1 text-whatsapp-disabledGray text-xs ml-2">
                                    <FileText className="h-3 w-3" />
                                    <span>{commit.totalFiles || 0}</span>
                                  </div>
                                </div>

                                {/* Action */}
                                <div className="col-span-1 flex items-center gap-1">
                                  <button
                                    onClick={() => openSummaryModal(commit)}
                                    className="flex items-center gap-1 text-blue-400 hover:text-blue-300 transition-colors bg-blue-400/10 hover:bg-blue-400/20 px-2 py-1 rounded font-medium text-xs"
                                  >
                                    <Eye className="h-3 w-3" />
                                    <span>Summary</span>
                                  </button>
                                  {commit.commitUrl && (
                                    <a
                                      href={commit.commitUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-whatsapp-primaryGreen hover:text-green-300 transition-colors p-1 rounded hover:bg-whatsapp-primaryGreen/10"
                                    >
                                      <GitCommit className="h-3 w-3" />
                                    </a>
                                  )}
                                </div>
                              </motion.div>
                            ))}
                        </div>
                      </div>

                      {/* Pagination */}
                      {Math.ceil(commitList.length / itemsPerPage) > 1 && (
                        <div className="flex items-center justify-between mt-6 p-4 bg-whatsapp-gray/30 rounded-lg border border-whatsapp-gray/50">
                          <div className="text-gray-400 text-sm">
                            Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
                            {Math.min(
                              currentPage * itemsPerPage,
                              commitList.length
                            )}{' '}
                            of {commitList.length} entries
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() =>
                                setCurrentPage(Math.max(1, currentPage - 1))
                              }
                              disabled={currentPage === 1}
                              className="px-3 py-1 bg-whatsapp-primaryGreen text-white rounded text-sm hover:bg-whatsapp-primaryGreen/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Previous
                            </button>
                            <span className="text-white text-sm px-2">
                              Page {currentPage} of{' '}
                              {Math.ceil(commitList.length / itemsPerPage)}
                            </span>
                            <button
                              onClick={() =>
                                setCurrentPage(
                                  Math.min(
                                    Math.ceil(commitList.length / itemsPerPage),
                                    currentPage + 1
                                  )
                                )
                              }
                              disabled={
                                currentPage >=
                                Math.ceil(commitList.length / itemsPerPage)
                              }
                              className="px-3 py-1 bg-whatsapp-primaryGreen text-white rounded text-sm hover:bg-whatsapp-primaryGreen/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Next
                            </button>
                          </div>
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

  // Summary Modal Component - Same as Commits Tab
  const SummaryModal = () => (
    <AnimatePresence>
      {showSummaryModal && selectedCommitSummary && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-[70]"
          onClick={() => setShowSummaryModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-whatsapp-gray rounded-xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto scroll-bar border border-whatsapp-secondaryGreen"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Eye className="h-5 w-5 text-whatsapp-primaryGreen" />
                Commit Summary
              </h3>
              <button
                onClick={() => setShowSummaryModal(false)}
                className="text-whatsapp-disabledGray hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-whatsapp-secondaryGreen/30 rounded-lg p-4">
                <h4 className="text-whatsapp-primaryGreen font-semibold mb-2">
                  Commit Details
                </h4>
                <p className="text-white text-sm mb-2">
                  {selectedCommitSummary.commitMessage}
                </p>
                <div className="flex items-center gap-4 text-xs text-whatsapp-disabledGray">
                  <span>
                    ID: {selectedCommitSummary.commitId?.substring(0, 8)}
                  </span>
                  <span>By: {selectedCommitSummary.committer}</span>
                  <span>
                    {formatDistanceToNow(
                      new Date(selectedCommitSummary.createdAt),
                      { addSuffix: true }
                    )}
                  </span>
                </div>
              </div>
              <div className="bg-whatsapp-secondaryGreen/30 rounded-lg p-4">
                {selectedCommitSummary.summary ? (
                  <div className="text-white">
                    {(() => {
                      // Handle different summary formats
                      let summaryText = '';
                      if (typeof selectedCommitSummary.summary === 'object') {
                        // Try to get Summary, summary, description, or changes field
                        summaryText =
                          selectedCommitSummary.summary.Summary ||
                          selectedCommitSummary.summary.summary ||
                          selectedCommitSummary.summary.description ||
                          selectedCommitSummary.summary.changes ||
                          '';
                      } else if (
                        typeof selectedCommitSummary.summary === 'string'
                      ) {
                        try {
                          const parsed = JSON.parse(
                            selectedCommitSummary.summary
                          );
                          summaryText =
                            parsed.Summary ||
                            parsed.summary ||
                            parsed.description ||
                            parsed.changes ||
                            '';
                        } catch {
                          summaryText = selectedCommitSummary.summary;
                        }
                      }

                      return summaryText ? (
                        <ReactMarkdown
                          className="prose prose-invert max-w-none leading-relaxed"
                          components={{
                            h1: ({ children }) => (
                              <h1 className="text-xl font-bold text-whatsapp-primaryGreen mt-4 mb-3 border-b border-whatsapp-secondaryGreen/50 pb-2">
                                {children}
                              </h1>
                            ),
                            h2: ({ children }) => (
                              <h2 className="text-lg font-semibold text-whatsapp-primaryGreen mt-4 mb-2">
                                {children}
                              </h2>
                            ),
                            h3: ({ children }) => (
                              <h3 className="text-base font-semibold text-whatsapp-primaryGreen mt-3 mb-2">
                                {children}
                              </h3>
                            ),
                            p: ({ children }) => (
                              <p className="text-gray-200 leading-normal mb-2">
                                {children}
                              </p>
                            ),
                            strong: ({ children }) => (
                              <strong className="text-whatsapp-primaryGreen font-semibold">
                                {children}
                              </strong>
                            ),
                            em: ({ children }) => (
                              <em className="text-yellow-300">{children}</em>
                            ),
                            code: ({ children }) => (
                              <code className="bg-whatsapp-secondaryGreen/70 px-2 py-0.5 rounded text-sm font-mono text-whatsapp-primaryGreen">
                                {children}
                              </code>
                            ),
                            ul: ({ children }) => (
                              <ul className="ml-4 list-disc text-sm mb-2 leading-normal text-gray-200">
                                {children}
                              </ul>
                            ),
                            ol: ({ children }) => (
                              <ol className="ml-4 list-decimal text-sm mb-2 leading-normal text-gray-200">
                                {children}
                              </ol>
                            ),
                            li: ({ children }) => (
                              <li className="mb-1 text-gray-200">{children}</li>
                            ),
                          }}
                        >
                          {summaryText}
                        </ReactMarkdown>
                      ) : (
                        <p className="text-whatsapp-disabledGray italic">
                          No AI summary available for this commit.
                        </p>
                      );
                    })()}
                  </div>
                ) : (
                  <p className="text-whatsapp-disabledGray italic">
                    No AI summary available for this commit.
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  const renderCommitDetailModal = () => {
    if (!selectedCommit || !showCommitModal) return null;

    const getCommitTypeColor = () => {
      const ca = selectedReport?.commitAnalysis || {};
      if (
        ca.features?.some((f) => f.description === selectedCommit.description)
      ) {
        return 'green';
      }
      if (ca.fixes?.some((f) => f.description === selectedCommit.description)) {
        return 'red';
      }
      if (
        ca.improvements?.some(
          (i) => i.description === selectedCommit.description
        )
      ) {
        return 'blue';
      }
      return 'gray';
    };

    const color = getCommitTypeColor();
    const colorClasses = {
      green: {
        bg: 'from-green-500/10 to-whatsapp-gray/30',
        border: 'border-green-500/20',
        icon: 'bg-green-500/20 text-green-400',
        badge: 'bg-green-500/20 text-green-400',
      },
      red: {
        bg: 'from-red-500/10 to-whatsapp-gray/30',
        border: 'border-red-500/20',
        icon: 'bg-red-500/20 text-red-400',
        badge: 'bg-red-500/20 text-red-400',
      },
      blue: {
        bg: 'from-blue-500/10 to-whatsapp-gray/30',
        border: 'border-blue-500/20',
        icon: 'bg-blue-500/20 text-blue-400',
        badge: 'bg-blue-500/20 text-blue-400',
      },
      gray: {
        bg: 'from-gray-500/10 to-whatsapp-gray/30',
        border: 'border-gray-500/20',
        icon: 'bg-gray-500/20 text-gray-400',
        badge: 'bg-gray-500/20 text-gray-400',
      },
    };

    const colors = colorClasses[color];

    return (
      <div className="fixed inset-0 z-[60] overflow-y-auto">
        <div className="flex items-center justify-center min-h-screen p-4 bg-black/70 backdrop-blur-sm">
          <div className="relative bg-gradient-to-br from-[#222E35] to-[#1c262d] rounded-xl w-full max-w-2xl border border-gray-700 shadow-2xl">
            {/* Modal Header */}
            <div className="sticky top-0 bg-gradient-to-r from-[#222E35] to-[#1c262d] backdrop-blur-sm border-b border-gray-700 p-6 flex items-center justify-between z-10">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${colors.icon}`}>
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">
                    Commit Details
                  </h2>
                  <p className="text-gray-400 mt-1 text-sm">
                    View commit summary and information
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowCommitModal(false);
                  setSelectedCommit(null);
                }}
                className="p-2 rounded-lg hover:bg-gray-700 text-gray-400 hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-4">
              {/* Commit Message/Description */}
              <div
                className={`bg-gradient-to-br ${colors.bg} rounded-lg p-5 border ${colors.border}`}
              >
                <h3 className="text-sm font-medium text-gray-400 mb-2">
                  Commit Message
                </h3>
                <p className="text-white text-base leading-relaxed font-medium mb-3">
                  {selectedCommit.commitMessage || selectedCommit.description}
                </p>
                {selectedCommit.fullSummary &&
                  selectedCommit.fullSummary !==
                    selectedCommit.commitMessage && (
                    <>
                      <h3 className="text-sm font-medium text-gray-400 mb-2 mt-4">
                        Full Summary
                      </h3>
                      <p className="text-white text-sm leading-relaxed whitespace-pre-wrap">
                        {selectedCommit.fullSummary}
                      </p>
                    </>
                  )}
              </div>

              {/* Commit Info Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Committer */}
                <div className="bg-whatsapp-gray/30 rounded-lg p-4 border border-gray-700">
                  <h3 className="text-sm font-medium text-gray-400 mb-2">
                    Committer
                  </h3>
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-8 h-8 rounded-full ${colors.icon} flex items-center justify-center`}
                    >
                      <span className="text-sm font-semibold">
                        {(selectedCommit.committer || 'Unknown')
                          ?.charAt(0)
                          .toUpperCase()}
                      </span>
                    </div>
                    <span className="text-white font-medium">
                      {selectedCommit.committer || 'Unknown'}
                    </span>
                  </div>
                </div>

                {/* Module */}
                {(selectedCommit.module || selectedCommit.moduleChanges) && (
                  <div className="bg-whatsapp-gray/30 rounded-lg p-4 border border-gray-700">
                    <h3 className="text-sm font-medium text-gray-400 mb-2">
                      Module
                    </h3>
                    <span
                      className={`px-3 py-1 ${colors.badge} rounded text-sm font-medium`}
                    >
                      {selectedCommit.module || 'N/A'}
                    </span>
                  </div>
                )}

                {/* Changes */}
                {(selectedCommit.additions !== undefined ||
                  selectedCommit.deletions !== undefined) && (
                  <div className="bg-whatsapp-gray/30 rounded-lg p-4 border border-gray-700">
                    <h3 className="text-sm font-medium text-gray-400 mb-2">
                      Code Changes
                    </h3>
                    <div className="flex items-center gap-3">
                      <span className="text-green-400 font-semibold">
                        +{selectedCommit.additions || 0}
                      </span>
                      <span className="text-red-400 font-semibold">
                        -{selectedCommit.deletions || 0}
                      </span>
                      <span className="text-gray-400 text-sm">
                        ({selectedCommit.totalFiles || 0} files)
                      </span>
                    </div>
                  </div>
                )}

                {/* Status */}
                <div className="bg-whatsapp-gray/30 rounded-lg p-4 border border-gray-700">
                  <h3 className="text-sm font-medium text-gray-400 mb-2">
                    Status
                  </h3>
                  {selectedCommit.isMerged ? (
                    <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded text-sm font-medium">
                      Merged
                    </span>
                  ) : (
                    <span className="px-3 py-1 bg-orange-500/20 text-orange-400 rounded text-sm font-medium">
                      Open
                    </span>
                  )}
                </div>

                {/* Date */}
                {selectedCommit.createdAt && (
                  <div className="bg-whatsapp-gray/30 rounded-lg p-4 border border-gray-700">
                    <h3 className="text-sm font-medium text-gray-400 mb-2">
                      Date
                    </h3>
                    <span className="text-white text-sm">
                      {new Date(selectedCommit.createdAt).toLocaleString()}
                    </span>
                  </div>
                )}

                {/* Commit ID */}
                {selectedCommit.commitId && (
                  <div className="bg-whatsapp-gray/30 rounded-lg p-4 border border-gray-700">
                    <h3 className="text-sm font-medium text-gray-400 mb-2">
                      Commit ID
                    </h3>
                    <code className="text-whatsapp-primaryGreen text-xs font-mono">
                      {selectedCommit.commitId.substring(0, 12)}...
                    </code>
                  </div>
                )}
              </div>

              {/* Commit URL */}
              {selectedCommit.commitUrl && (
                <div className="bg-whatsapp-gray/30 rounded-lg p-4 border border-gray-700">
                  <a
                    href={selectedCommit.commitUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-whatsapp-primaryGreen hover:underline text-sm flex items-center gap-2"
                  >
                    <GitMerge className="h-4 w-4" />
                    View on GitHub
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (!organizationId) {
    return null;
  }

  return (
    <>
      <div className="space-y-6">
        {loading || checkingHierarchy ? (
          <div className="flex items-center justify-center h-64 bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-xl border border-gray-700">
            <div className="text-center">
              <Loader className="h-8 w-8 text-whatsapp-primaryGreen animate-spin mx-auto mb-4" />
              <p className="text-gray-400">Loading reports...</p>
            </div>
          </div>
        ) : !hasHierarchy ? (
          <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 via-whatsapp-gray/60 to-whatsapp-gray/70 rounded-xl p-8 border border-gray-700 shadow-lg">
            <div className="flex flex-col items-center justify-center text-center py-8">
              <div className="bg-gradient-to-br from-whatsapp-primaryGreen/30 to-whatsapp-primaryGreen/10 p-6 rounded-full mb-6 border border-whatsapp-primaryGreen/30">
                <Settings className="h-12 w-12 text-whatsapp-primaryGreen" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">
                Complete Your Account Settings
              </h3>
              <p className="text-gray-300 text-lg mb-2 max-w-md">
                To receive weekly project reports, consider completing your
                basic account settings.
              </p>
              <p className="text-gray-400 text-sm mb-6 max-w-md">
                Set up your organizational hierarchy and teams to get automated
                weekly insights every Saturday, including development activity,
                commits, pull requests, and issue resolution.
              </p>
              <button
                onClick={() => navigate('/settings?tab=hierarchy')}
                className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-whatsapp-primaryGreen to-whatsapp-primaryGreen/80 text-white rounded-lg hover:from-whatsapp-primaryGreen/90 hover:to-whatsapp-primaryGreen/70 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <Settings className="h-5 w-5" />
                Set Up Hierarchy
              </button>
            </div>
          </div>
        ) : error ? (
          <div className="bg-gradient-to-br from-red-500/20 to-red-500/10 border border-red-500/30 rounded-xl p-6 text-center">
            <p className="text-red-400">{error}</p>
            <button
              onClick={() => checkHierarchyAndFetchReports(0)}
              className="mt-4 px-4 py-2 bg-whatsapp-primaryGreen text-white rounded-lg hover:bg-whatsapp-primaryGreen/80 transition-colors"
            >
              Retry
            </button>
          </div>
        ) : reportHistory.length === 0 ? (
          <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-xl p-12 border border-gray-700 text-center">
            <div className="bg-whatsapp-primaryGreen/20 p-4 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
              <FileText className="h-10 w-10 text-whatsapp-primaryGreen" />
            </div>
            <p className="text-gray-300 text-lg font-medium mb-2">
              Weekly reports coming soon!
            </p>
            <p className="text-gray-400 text-sm">
              We will analyze your weekly summary every Saturday. Your first
              report will appear after the next scheduled analysis.
            </p>
          </div>
        ) : (
          <div className="rounded-xl">
            <div className="overflow-x-auto rounded-lg border border-gray-700/50">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-whatsapp-gray/50 to-whatsapp-gray/30 border-b border-gray-700">
                    <th className="text-left py-4 px-5 text-sm font-semibold text-gray-300">
                      Period
                    </th>
                    <th className="text-center py-4 px-5 text-sm font-semibold text-gray-300">
                      Commits
                    </th>
                    <th className="text-center py-4 px-5 text-sm font-semibold text-gray-300">
                      PRs Merged
                    </th>
                    <th className="text-center py-4 px-5 text-sm font-semibold text-gray-300">
                      Issues Fixed
                    </th>
                    <th className="text-center py-4 px-5 text-sm font-semibold text-gray-300">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700/30">
                  {reportHistory.map((report, index) => (
                    <tr
                      key={report.id}
                      className="border-b border-gray-700/20 hover:bg-gradient-to-r hover:from-whatsapp-gray/30 hover:to-whatsapp-secondaryGreen/10 transition-all duration-200 group"
                    >
                      <td className="py-5 px-5">
                        <div className="flex items-center gap-3">
                          <div className="bg-whatsapp-primaryGreen/10 p-2 rounded-lg group-hover:bg-whatsapp-primaryGreen/20 transition-colors">
                            <Calendar className="h-4 w-4 text-whatsapp-primaryGreen" />
                          </div>
                          <div>
                            <div className="font-semibold text-white">
                              {formatDateRange(
                                report.periodStart,
                                report.periodEnd
                              )}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              {new Date(
                                report.periodStart
                              ).toLocaleDateString()}{' '}
                              -{' '}
                              {new Date(report.periodEnd).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-5 px-5 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <GitCommit className="h-4 w-4 text-gray-500" />
                          <span className="text-white font-semibold">
                            {report.metrics?.totalCommits ?? '—'}
                          </span>
                        </div>
                      </td>
                      <td className="py-5 px-5 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <GitMerge className="h-4 w-4 text-green-400" />
                          <span className="text-white font-semibold">
                            {report.metrics?.prsMerged ?? '—'}
                          </span>
                        </div>
                      </td>
                      <td className="py-5 px-5 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-blue-400" />
                          <span className="text-white font-semibold">
                            {report.metrics?.issuesFixed ?? '—'}
                          </span>
                        </div>
                      </td>
                      <td className="py-5 px-5 text-center">
                        <button
                          onClick={() => loadReport(report)}
                          disabled={loadingReport}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-whatsapp-primaryGreen/20 to-whatsapp-primaryGreen/10 text-whatsapp-primaryGreen hover:from-whatsapp-primaryGreen/30 hover:to-whatsapp-primaryGreen/20 transition-all duration-200 text-sm font-semibold border border-whatsapp-primaryGreen/30 hover:border-whatsapp-primaryGreen/50 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                        >
                          {loadingReport && selectedReport?.id === report.id ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-whatsapp-primaryGreen"></div>
                              Loading...
                            </>
                          ) : (
                            <>
                              <Eye className="h-4 w-4" />
                              View Report
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Pagination Controls */}
            {totalReports > reportsPerPage && (
              <div className="flex items-center justify-between mt-6 p-4 bg-gradient-to-r from-whatsapp-gray/30 to-whatsapp-gray/20 rounded-lg border border-whatsapp-gray/50">
                <div className="text-gray-400 text-sm">
                  Showing {(reportsPage - 1) * reportsPerPage + 1} to{' '}
                  {Math.min(reportsPage * reportsPerPage, totalReports)} of{' '}
                  {totalReports} reports
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={handlePreviousReportsPage}
                    disabled={reportsPage <= 1 || loading}
                    className={`flex items-center justify-center w-8 h-8 rounded-md transition-all ${
                      reportsPage > 1 && !loading
                        ? 'bg-whatsapp-gray/20 hover:bg-whatsapp-gray/30 text-white'
                        : 'bg-whatsapp-gray/10 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
                  </button>

                  <div className="flex items-center gap-1 text-sm">
                    <span className="font-medium text-white">
                      {reportsPage}
                    </span>
                    <span className="text-gray-500">/</span>
                    <span className="text-gray-400">
                      {Math.ceil(totalReports / reportsPerPage)}
                    </span>
                  </div>

                  <button
                    onClick={handleNextReportsPage}
                    disabled={
                      reportsPage >= Math.ceil(totalReports / reportsPerPage) ||
                      loading
                    }
                    className={`flex items-center justify-center w-8 h-8 rounded-md transition-all ${
                      reportsPage < Math.ceil(totalReports / reportsPerPage) &&
                      !loading
                        ? 'bg-whatsapp-gray/20 hover:bg-whatsapp-gray/30 text-white'
                        : 'bg-whatsapp-gray/10 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Modals */}
        {showModal && selectedReport && renderReportModal()}
        {showCommitModal && renderCommitDetailModal()}
        <SummaryModal />
      </div>
    </>
  );
};

export default ProjectReportsSection;
