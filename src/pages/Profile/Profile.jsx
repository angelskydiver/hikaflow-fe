import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Eye,
  GitCommit,
  GitMerge,
  HelpCircle,
  Info,
  Loader,
  Mail,
  MessageSquare,
  Plus,
  Shield,
  Terminal,
  Trash2,
  TrendingUp,
  User,
  UserRound,
  X,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
import FlexibleInput from '../../components/Input/Input';
import { Error, Success } from '../../config/helpers/toast-helper';
import {
  addGitContributorName,
  deleteGitContributorName,
  getGitContributorNames,
} from '../../service/account';
import { getWeeklyReportById, listWeeklyReports } from '../../service/reports';
import { useOrganizationStore } from '../../store/organization';
import { useUserStore } from '../../store/user';

const Profile = () => {
  const navigate = useNavigate();
  const { account, user } = useUserStore();
  const { organizationId, role } = useOrganizationStore();
  const [reportHistory, setReportHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [loadingReport, setLoadingReport] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMoreReports, setHasMoreReports] = useState(false);
  const [totalReports, setTotalReports] = useState(0);
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' or 'reports'
  const [gitNames, setGitNames] = useState([]);
  const [newGitName, setNewGitName] = useState('');
  const [showGitHelp, setShowGitHelp] = useState(false);
  const [gitNameError, setGitNameError] = useState('');
  const [saving, setSaving] = useState(false);
  const [loadingGitNames, setLoadingGitNames] = useState(true);

  const fetchGitContributorNames = useCallback(async () => {
    const accountId = account?.id || localStorage.getItem('accountId');
    if (!accountId) return;

    try {
      setLoadingGitNames(true);
      const response = await getGitContributorNames(accountId);
      setGitNames(response?.data || []);
    } catch (err) {
      console.error('Error fetching Git contributor names:', err);
    } finally {
      setLoadingGitNames(false);
    }
  }, [account?.id]);

  const normalizeReportResponse = useCallback(
    (apiResponse, fallbackType = 'CONTRIBUTOR') => {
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
          reportContent?.reportType ?? payload?.reportType ?? fallbackType,
        id: payload?.id ?? reportContent?.id ?? null,
      };
    },
    []
  );

  const fetchReportHistory = useCallback(
    async (skip = 0) => {
      const accountId = account?.id || localStorage.getItem('accountId');
      if (!accountId || !organizationId) return;

      try {
        if (skip === 0) {
          setLoading(true);
          setError(null);
        }
        // Use listWeeklyReports API for pagination support
        const response = await listWeeklyReports({
          organizationId,
          reportType: 'CONTRIBUTOR',
          accountId: accountId,
          skip: skip,
          take: 5,
        });

        if (response) {
          const reports = response.reports || [];
          if (skip === 0) {
            setReportHistory(reports);
          } else {
            setReportHistory((prev) => [...prev, ...reports]);
          }
          setHasMoreReports(response.hasMore || false);
          setTotalReports(response.total || reports.length);
        }
      } catch (err) {
        console.error('Error fetching report history:', err);
        if (skip === 0) {
          setError('Failed to load reports. Please try again.');
        }
      } finally {
        if (skip === 0) {
          setLoading(false);
        }
      }
    },
    [account?.id, organizationId]
  );

  useEffect(() => {
    const accountId = account?.id || localStorage.getItem('accountId');
    if (accountId && organizationId) {
      fetchGitContributorNames();
      fetchReportHistory();
    }
  }, [
    account?.id,
    organizationId,
    fetchGitContributorNames,
    fetchReportHistory,
  ]);

  const validateGitName = (value) => {
    if (!value.trim()) {
      return 'Git contributor name is required';
    }
    if (value.trim().length < 2) {
      return 'Git contributor name must be at least 2 characters';
    }
    // Allow spaces and any reasonable characters (Git committer names can have spaces like "Mudassir Siddiqui")
    if (
      gitNames.some((n) => n.name.toLowerCase() === value.trim().toLowerCase())
    ) {
      return 'This Git contributor name already exists';
    }
    return '';
  };

  const handleAddGitName = async () => {
    const validation = validateGitName(newGitName);
    setGitNameError(validation);

    if (validation) return;

    const accountId = account?.id || localStorage.getItem('accountId');
    if (!accountId) return;

    try {
      setSaving(true);
      await addGitContributorName(accountId, newGitName.trim());
      Success('Git contributor name added successfully');
      setNewGitName('');
      await fetchGitContributorNames();
      window.dispatchEvent(new Event('gitContributorNamesUpdated'));
    } catch (err) {
      const errorMsg =
        err?.response?.data?.message || 'Failed to add Git contributor name';
      setGitNameError(errorMsg);
      Error(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteGitName = async (id) => {
    if (
      !window.confirm(
        'Are you sure you want to remove this Git contributor name?'
      )
    ) {
      return;
    }

    const accountId = account?.id || localStorage.getItem('accountId');
    if (!accountId) return;

    try {
      await deleteGitContributorName(accountId, id);
      Success('Git contributor name removed successfully');
      await fetchGitContributorNames();
      window.dispatchEvent(new Event('gitContributorNamesUpdated'));
    } catch (err) {
      Error(
        err?.response?.data?.message || 'Failed to remove Git contributor name'
      );
    }
  };

  const loadReportForWeek = async (weekReport) => {
    try {
      setLoadingReport(true);
      setError(null);

      // Fetch full report by ID
      if (weekReport.id) {
        const response = await getWeeklyReportById(weekReport.id);
        const normalizedReport = normalizeReportResponse(
          response,
          'CONTRIBUTOR'
        );
        if (normalizedReport) {
          setSelectedReport(normalizedReport);
          setShowReportModal(true);
        }
      } else if (weekReport.reportData) {
        const normalizedReport = normalizeReportResponse(
          weekReport.reportData,
          'CONTRIBUTOR'
        );
        if (normalizedReport) {
          setSelectedReport(normalizedReport);
          setShowReportModal(true);
        }
      }
    } catch (err) {
      console.error('Error loading report:', err);
      setError('Failed to load report. Please try again.');
    } finally {
      setLoadingReport(false);
    }
  };

  const loadMoreReports = async () => {
    const accountId = account?.id || localStorage.getItem('accountId');
    if (!accountId || !organizationId || loadingMore) return;

    try {
      setLoadingMore(true);
      const response = await listWeeklyReports({
        organizationId,
        reportType: 'CONTRIBUTOR',
        accountId: accountId,
        skip: reportHistory.length,
        take: 5,
      });

      if (response) {
        const newReports = response.reports || [];
        setReportHistory([...reportHistory, ...newReports]);
        setHasMoreReports(response.hasMore || false);
        setTotalReports(
          response.total || reportHistory.length + newReports.length
        );
      }
    } catch (err) {
      console.error('Error loading more reports:', err);
    } finally {
      setLoadingMore(false);
    }
  };

  const formatWeekRange = (periodStart, periodEnd) => {
    const start = new Date(periodStart);
    const end = new Date(periodEnd);
    return `${start.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })} - ${end.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })}`;
  };

  const accountId = account?.id || localStorage.getItem('accountId');
  if (!accountId) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-gray-400">Please log in to view your profile.</p>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-whatsapp-gray">
      {/* Header */}
      <div className="flex items-center justify-between px-8 py-4 border-b border-whatsapp-gray/20 bg-whatsapp-gray sticky top-0 z-10">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-400 hover:text-white transition-colors bg-whatsapp-secondaryGreen/30 px-4 py-2 rounded-lg hover:bg-whatsapp-secondaryGreen/50"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back
        </button>
        <h1 className="text-2xl font-bold text-white">Profile</h1>
        <div className="w-[120px]"></div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 px-8 py-4 border-b border-whatsapp-gray/20 bg-whatsapp-gray/50">
        <button
          onClick={() => setActiveTab('profile')}
          className={`px-6 py-2 rounded-lg font-medium transition-all ${
            activeTab === 'profile'
              ? 'bg-whatsapp-primaryGreen text-white'
              : 'text-gray-400 hover:text-white hover:bg-whatsapp-gray/50'
          }`}
        >
          Profile Settings
        </button>
        <button
          onClick={() => setActiveTab('reports')}
          className={`px-6 py-2 rounded-lg font-medium transition-all ${
            activeTab === 'reports'
              ? 'bg-whatsapp-primaryGreen text-white'
              : 'text-gray-400 hover:text-white hover:bg-whatsapp-gray/50'
          }`}
        >
          Weekly Reports
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6 scroll-bar">
        {activeTab === 'profile' ? (
          <div className="max-w-3xl mx-auto space-y-6">
            {/* Profile Information */}
            <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-xl p-6 border border-gray-700">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                <User className="h-6 w-6 text-whatsapp-primaryGreen" />
                Profile Information
              </h2>

              <div className="space-y-4">
                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Full Name
                  </label>
                  <FlexibleInput
                    value={`${user?.firstName || ''} ${
                      user?.lastName || ''
                    }`.trim()}
                    disabled
                    icon={UserRound}
                    iconClass="text-whatsapp-primaryGreen"
                    className="py-4 text-[16px] text-white border-none disabled:bg-whatsapp-gray/60 disabled:text-gray-300"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Email
                  </label>
                  <FlexibleInput
                    value={user?.email || ''}
                    disabled
                    type="email"
                    icon={Mail}
                    iconClass="text-whatsapp-primaryGreen"
                    className="py-4 text-[16px] text-white border-none disabled:bg-whatsapp-gray/60 disabled:text-gray-300"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div className="bg-whatsapp-gray/40 border border-gray-700/60 rounded-lg p-4">
                    <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">
                      Account Status
                    </p>
                    <p className="text-white font-semibold text-sm">
                      {account?.status
                        ? account.status.toUpperCase()
                        : 'ACTIVE'}
                    </p>
                  </div>

                  <div className="bg-whatsapp-gray/40 border border-gray-700/60 rounded-lg p-4">
                    <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">
                      Organization Role
                    </p>
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 text-whatsapp-primaryGreen" />
                      <p className="text-white font-semibold text-sm">
                        {role ? role.replace(/_/g, ' ') : 'NOT ASSIGNED'}
                      </p>
                    </div>
                  </div>

                  <div className="bg-whatsapp-gray/40 border border-gray-700/60 rounded-lg p-4">
                    <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">
                      Account Created
                    </p>
                    <p className="text-white font-semibold text-sm">
                      {account?.createdAt
                        ? new Date(account.createdAt).toLocaleDateString()
                        : '—'}
                    </p>
                  </div>

                  <div className="bg-whatsapp-gray/40 border border-gray-700/60 rounded-lg p-4">
                    <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">
                      Organization Status
                    </p>
                    <p className="text-white font-semibold text-sm">
                      {organizationId ? 'CONNECTED' : 'NOT JOINED'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Git Contributor Names */}
            <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-xl p-6 border border-gray-700">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white flex items-center gap-3">
                  <Terminal className="h-6 w-6 text-whatsapp-primaryGreen" />
                  Git Contributor Names
                </h2>
                <button
                  onClick={() => setShowGitHelp(!showGitHelp)}
                  className="text-whatsapp-primaryGreen hover:text-whatsapp-primaryGreen/80 transition-colors"
                  title="How to find your Git contributor name"
                >
                  <HelpCircle className="h-5 w-5" />
                </button>
              </div>

              {/* Help Tooltip */}
              {showGitHelp && (
                <div className="mb-6 bg-gradient-to-br from-whatsapp-primaryGreen/20 to-whatsapp-secondaryGreen/10 border border-whatsapp-primaryGreen/30 rounded-lg p-4 relative">
                  <button
                    onClick={() => setShowGitHelp(false)}
                    className="absolute top-2 right-2 text-gray-400 hover:text-white transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  <div className="flex items-start gap-3">
                    <Info className="h-5 w-5 text-whatsapp-primaryGreen mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <h4 className="text-sm font-semibold text-white mb-2">
                        How to find your Git contributor name
                      </h4>
                      <p className="text-xs text-gray-300 mb-3">
                        This is the name that appears in your Git commits. It
                        can include spaces (e.g., "Mudassir Siddiqui" or
                        "mudassir693").
                      </p>
                      <div className="space-y-2 text-xs text-gray-300">
                        <p className="font-semibold text-whatsapp-primaryGreen">
                          Quick ways to find it:
                        </p>
                        <ul className="space-y-1 list-disc ml-4">
                          <li>
                            <strong>GitHub/Bitbucket:</strong> Check the
                            committer name shown next to your commits
                          </li>
                          <li>
                            <strong>Command line:</strong>{' '}
                            <code className="text-whatsapp-primaryGreen">
                              git log --format='%an' -1
                            </code>{' '}
                            (Windows) or{' '}
                            <code className="text-whatsapp-primaryGreen">
                              git log --format='%an' | head -1
                            </code>{' '}
                            (Linux/Mac)
                          </li>
                        </ul>
                        <p className="text-gray-400 mt-2">
                          💡 You can add multiple names if you use different
                          names across repositories.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Add New Git Name */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Add Git Contributor Name
                </label>
                <div className="flex gap-3">
                  <div className="flex-1">
                    <FlexibleInput
                      placeholder="e.g., john-doe or john.doe"
                      icon={Terminal}
                      iconClass="text-whatsapp-primaryGreen"
                      className="p-2 py-4 outline-none text-secondary border-none active:outline-none text-left text-[16px] text-white"
                      value={newGitName}
                      onChange={(e) => {
                        setNewGitName(e.target.value);
                        setGitNameError('');
                      }}
                      error={gitNameError}
                    />
                  </div>
                  <button
                    onClick={handleAddGitName}
                    disabled={saving || !newGitName.trim()}
                    className="px-6 py-4 bg-gradient-to-r from-whatsapp-primaryGreen to-whatsapp-primaryGreen/80 text-white rounded-lg hover:from-whatsapp-primaryGreen/90 hover:to-whatsapp-primaryGreen/70 transition-all duration-200 font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {saving ? (
                      <Loader className="h-4 w-4 animate-spin" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                    Add
                  </button>
                </div>
                {gitNameError && (
                  <p className="text-red-400 text-xs mt-1">{gitNameError}</p>
                )}
              </div>

              {/* Git Names List */}
              {loadingGitNames ? (
                <div className="flex items-center justify-center py-8">
                  <Loader className="h-6 w-6 text-whatsapp-primaryGreen animate-spin" />
                </div>
              ) : gitNames.length === 0 ? (
                <div className="bg-whatsapp-gray/30 rounded-lg p-8 border border-gray-700 text-center">
                  <Terminal className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400 mb-2">
                    No Git contributor names added yet
                  </p>
                  <p className="text-gray-500 text-sm">
                    Add your Git contributor name to start receiving personal
                    contribution reports
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {gitNames.map((gitName) => (
                    <div
                      key={gitName.id}
                      className="bg-whatsapp-gray/30 rounded-lg p-4 border border-gray-700 flex items-center justify-between group hover:border-gray-600 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
                          <Terminal className="h-4 w-4 text-whatsapp-primaryGreen" />
                        </div>
                        <div>
                          <p className="text-white font-medium">
                            {gitName.name}
                          </p>
                          <p className="text-gray-400 text-xs">
                            Used for matching commits
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteGitName(gitName.id)}
                        className="p-2 text-gray-400 hover:text-red-400 transition-colors rounded-lg hover:bg-red-500/10"
                        title="Remove Git contributor name"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Reports Tab - Only Table */}
            {loading && reportHistory.length === 0 ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <Loader className="h-8 w-8 text-whatsapp-primaryGreen animate-spin mx-auto mb-4" />
                  <p className="text-gray-400">Loading reports...</p>
                </div>
              </div>
            ) : error && reportHistory.length === 0 ? (
              <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-6 text-center">
                <p className="text-red-400">{error}</p>
                <button
                  onClick={() => fetchReportHistory(0)}
                  className="mt-4 px-4 py-2 bg-whatsapp-primaryGreen text-white rounded-lg hover:bg-whatsapp-primaryGreen/80 transition-colors"
                >
                  Retry
                </button>
              </div>
            ) : reportHistory.length === 0 ? (
              <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/40 to-whatsapp-gray/60 rounded-lg p-6 border border-whatsapp-gray/30 text-center">
                <h3 className="text-xl font-semibold text-white mb-2">
                  Weekly performance scans
                </h3>
                <p className="text-gray-300 text-sm">
                  We will scan your weekly performance every Saturday. You can
                  see the results right here once the first report is generated.
                </p>
              </div>
            ) : (
              <>
                {/* Report History Table */}
                {reportHistory.length > 0 && (
                  <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 via-whatsapp-gray/60 to-whatsapp-gray/70 rounded-xl p-6 border border-gray-700">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="bg-gradient-to-br from-whatsapp-primaryGreen/30 to-whatsapp-primaryGreen/10 p-3 rounded-lg border border-whatsapp-primaryGreen/30">
                          <TrendingUp className="h-6 w-6 text-whatsapp-primaryGreen" />
                        </div>
                        <div>
                          <h2 className="text-2xl font-bold text-white">
                            Your Weekly Performance
                          </h2>
                          <p className="text-gray-400 text-sm mt-1">
                            Track your progress and improve your code quality
                          </p>
                        </div>
                      </div>
                      {reportHistory.length > 0 && (
                        <div className="bg-whatsapp-primaryGreen/20 px-4 py-2 rounded-full border border-whatsapp-primaryGreen/30">
                          <span className="text-whatsapp-primaryGreen text-sm font-semibold">
                            {reportHistory.length}{' '}
                            {reportHistory.length === 1 ? 'Report' : 'Reports'}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="bg-gradient-to-r from-whatsapp-gray/50 to-whatsapp-gray/30 border-b border-whatsapp-gray/30">
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                              Week
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                              <div className="flex items-center gap-2">
                                <GitCommit className="h-4 w-4" />
                                Commits
                              </div>
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                              <div className="flex items-center gap-2">
                                <CheckCircle2 className="h-4 w-4" />
                                Issues Fixed
                              </div>
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                              <div className="flex items-center gap-2">
                                <MessageSquare className="h-4 w-4" />
                                Open Issues
                              </div>
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                              <div className="flex items-center gap-2">
                                <GitMerge className="h-4 w-4" />
                                PRs Merged
                              </div>
                            </th>
                            <th className="px-4 py-3 text-center text-xs font-semibold text-gray-300 uppercase tracking-wider">
                              Action
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-whatsapp-gray/20">
                          {reportHistory.map((weekReport) => {
                            const metrics = weekReport.metrics || {};
                            return (
                              <tr
                                key={weekReport.id}
                                className="bg-whatsapp-gray/20 hover:bg-gradient-to-r hover:from-whatsapp-secondaryGreen/20 hover:to-whatsapp-gray/30 transition-all cursor-pointer"
                                onClick={() => loadReportForWeek(weekReport)}
                              >
                                <td className="px-4 py-4 whitespace-nowrap">
                                  <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4 text-whatsapp-primaryGreen" />
                                    <div>
                                      <p className="text-white font-medium text-sm">
                                        {formatWeekRange(
                                          weekReport.periodStart,
                                          weekReport.periodEnd
                                        )}
                                      </p>
                                      <p className="text-gray-400 text-xs">
                                        {new Date(
                                          weekReport.createdAt
                                        ).toLocaleDateString()}
                                      </p>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-4 py-4 whitespace-nowrap">
                                  <div className="flex items-center gap-2">
                                    <GitCommit className="h-4 w-4 text-whatsapp-primaryGreen" />
                                    <span className="text-white font-semibold">
                                      {metrics.totalCommits || 0}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-4 py-4 whitespace-nowrap">
                                  <div className="flex items-center gap-2">
                                    <CheckCircle2 className="h-4 w-4 text-green-400" />
                                    <span className="text-white font-semibold">
                                      {metrics.issuesFixed || 0}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-4 py-4 whitespace-nowrap">
                                  <div className="flex items-center gap-2">
                                    <MessageSquare className="h-4 w-4 text-orange-400" />
                                    <span className="text-white font-semibold">
                                      {metrics.openIssues || 0}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-4 py-4 whitespace-nowrap">
                                  <div className="flex items-center gap-2">
                                    <GitMerge className="h-4 w-4 text-blue-400" />
                                    <span className="text-white font-semibold">
                                      {metrics.prsMerged || 0}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-4 py-4 whitespace-nowrap text-center">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      loadReportForWeek(weekReport);
                                    }}
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-whatsapp-primaryGreen to-whatsapp-primaryGreen/80 text-white rounded-lg hover:from-whatsapp-primaryGreen/90 hover:to-whatsapp-primaryGreen/70 transition-all duration-200 font-semibold text-sm shadow-lg hover:shadow-xl transform hover:scale-105"
                                  >
                                    <Eye className="h-4 w-4" />
                                    View Report
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {hasMoreReports && (
                      <div className="flex justify-center mt-6">
                        <button
                          onClick={loadMoreReports}
                          disabled={loadingMore}
                          className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-whatsapp-primaryGreen to-whatsapp-primaryGreen/80 text-white rounded-lg hover:from-whatsapp-primaryGreen/90 hover:to-whatsapp-primaryGreen/70 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                        >
                          {loadingMore ? (
                            <>
                              <Loader className="h-4 w-4 animate-spin" />
                              Loading more reports...
                            </>
                          ) : (
                            <>
                              <Plus className="h-4 w-4" />
                              Load More Reports ({reportHistory.length} of{' '}
                              {totalReports})
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>

      {/* Report Detail Modal */}
      {showReportModal && selectedReport && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gradient-to-br from-whatsapp-gray via-whatsapp-secondaryGreen/20 to-whatsapp-gray rounded-xl border border-whatsapp-primaryGreen/30 shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto scroll-bar">
            <div className="sticky top-0 bg-gradient-to-r from-whatsapp-gray to-whatsapp-secondaryGreen/30 border-b border-whatsapp-primaryGreen/30 p-6 flex items-center justify-between z-10">
              <div className="flex items-center gap-3">
                <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-whatsapp-primaryGreen" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">
                    Weekly Performance Report
                  </h2>
                  <p className="text-gray-400 text-sm">
                    {selectedReport.period?.start && selectedReport.period?.end
                      ? formatWeekRange(
                          selectedReport.period.start,
                          selectedReport.period.end
                        )
                      : 'Weekly Report'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowReportModal(false);
                  setSelectedReport(null);
                }}
                className="p-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-whatsapp-gray/50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6">
              {loadingReport ? (
                <div className="flex items-center justify-center py-12">
                  <Loader className="h-8 w-8 text-whatsapp-primaryGreen animate-spin" />
                </div>
              ) : selectedReport ? (
                <div className="space-y-6">
                  {/* Metrics Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Total Commits */}
                    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-lg p-5 border border-whatsapp-primaryGreen/30">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
                          <GitCommit className="h-5 w-5 text-whatsapp-primaryGreen" />
                        </div>
                        <div>
                          <p className="text-gray-300 text-sm font-medium">
                            Total Commits
                          </p>
                          <p className="text-2xl font-bold text-white">
                            {selectedReport.metrics?.commits?.total || 0}
                          </p>
                        </div>
                      </div>
                      <p className="text-gray-400 text-xs">
                        {selectedReport.metrics?.commits?.merged || 0} merged
                      </p>
                    </div>

                    {/* Pull Requests */}
                    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-lg p-5 border border-blue-500/30">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="bg-blue-500/20 p-2 rounded-lg">
                          <GitMerge className="h-5 w-5 text-blue-400" />
                        </div>
                        <div>
                          <p className="text-gray-300 text-sm font-medium">
                            Pull Requests
                          </p>
                          <p className="text-2xl font-bold text-white">
                            {selectedReport.metrics?.pullRequests?.created || 0}
                          </p>
                        </div>
                      </div>
                      <p className="text-gray-400 text-xs">
                        {selectedReport.metrics?.pullRequests?.merged || 0}{' '}
                        merged
                      </p>
                    </div>

                    {/* Issues Fixed */}
                    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-lg p-5 border border-emerald-500/30">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="bg-emerald-500/20 p-2 rounded-lg">
                          <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                        </div>
                        <div>
                          <p className="text-gray-300 text-sm font-medium">
                            Issues Fixed
                          </p>
                          <p className="text-2xl font-bold text-white">
                            {selectedReport.metrics?.issues?.fixed || 0}
                          </p>
                        </div>
                      </div>
                      <p className="text-gray-400 text-xs">
                        {selectedReport.metrics?.issues?.opened || 0} opened
                      </p>
                    </div>

                    {/* Issues Open */}
                    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-lg p-5 border border-orange-500/30">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="bg-orange-500/20 p-2 rounded-lg">
                          <MessageSquare className="h-5 w-5 text-orange-400" />
                        </div>
                        <div>
                          <p className="text-gray-300 text-sm font-medium">
                            Issues Open
                          </p>
                          <p className="text-2xl font-bold text-white">
                            {selectedReport.metrics?.issues?.stillOpen || 0}
                          </p>
                        </div>
                      </div>
                      <p className="text-gray-400 text-xs">
                        {selectedReport.metrics?.issues?.closed || 0} closed
                      </p>
                    </div>
                  </div>

                  {/* Charts Section */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Commits Distribution Chart */}
                    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-xl p-6 border border-gray-700">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
                          <GitCommit className="h-5 w-5 text-whatsapp-primaryGreen" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-white">
                            Commits Distribution
                          </h3>
                          <p className="text-sm text-gray-400 mt-1">
                            Merged vs Open
                          </p>
                        </div>
                      </div>
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={[
                                {
                                  name: 'Merged',
                                  value:
                                    selectedReport.metrics?.commits?.merged ||
                                    0,
                                },
                                {
                                  name: 'Open',
                                  value:
                                    (selectedReport.metrics?.commits?.total ||
                                      0) -
                                    (selectedReport.metrics?.commits?.merged ||
                                      0),
                                },
                              ]}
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
                              <Cell fill="#00A884" />
                              <Cell fill="#2196F3" />
                            </Pie>
                            <Tooltip
                              contentStyle={{
                                backgroundColor: '#222E35',
                                border: '1px solid #374151',
                                borderRadius: '8px',
                                color: '#FFFFFF',
                              }}
                            />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Pull Requests Chart */}
                    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-xl p-6 border border-gray-700">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="bg-blue-500/20 p-2 rounded-lg">
                          <GitMerge className="h-5 w-5 text-blue-400" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-white">
                            Pull Requests
                          </h3>
                          <p className="text-sm text-gray-400 mt-1">
                            Created vs Merged
                          </p>
                        </div>
                      </div>
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={[
                                {
                                  name: 'Created',
                                  value:
                                    selectedReport.metrics?.pullRequests
                                      ?.created || 0,
                                },
                                {
                                  name: 'Merged',
                                  value:
                                    selectedReport.metrics?.pullRequests
                                      ?.merged || 0,
                                },
                              ]}
                              cx="50%"
                              cy="50%"
                              labelLine
                              label={(entry) => {
                                const { name, value, percent } = entry;
                                return `${name}: ${value} (${(
                                  percent * 100
                                ).toFixed(0)}%)`;
                              }}
                              outerRadius={100}
                              dataKey="value"
                            >
                              <Cell fill="#00A884" />
                              <Cell fill="#2196F3" />
                            </Pie>
                            <Tooltip
                              contentStyle={{
                                backgroundColor: '#222E35',
                                border: '1px solid #374151',
                                borderRadius: '8px',
                                color: '#FFFFFF',
                              }}
                            />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Issues Status Chart */}
                    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-xl p-6 border border-gray-700">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="bg-emerald-500/20 p-2 rounded-lg">
                          <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-white">
                            Issues Status
                          </h3>
                          <p className="text-sm text-gray-400 mt-1">
                            Fixed vs Open
                          </p>
                        </div>
                      </div>
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={[
                                {
                                  name: 'Fixed',
                                  value:
                                    selectedReport.metrics?.issues?.fixed || 0,
                                },
                                {
                                  name: 'Open',
                                  value:
                                    selectedReport.metrics?.issues?.stillOpen ||
                                    0,
                                },
                              ]}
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
                              <Cell fill="#4CAF50" />
                              <Cell fill="#FF9800" />
                            </Pie>
                            <Tooltip
                              contentStyle={{
                                backgroundColor: '#222E35',
                                border: '1px solid #374151',
                                borderRadius: '8px',
                                color: '#FFFFFF',
                              }}
                            />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Activity Overview */}
                    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-xl p-6 border border-gray-700">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="bg-purple-500/20 p-2 rounded-lg">
                          <TrendingUp className="h-5 w-5 text-purple-400" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-white">
                            Activity Overview
                          </h3>
                          <p className="text-sm text-gray-400 mt-1">
                            Weekly Summary
                          </p>
                        </div>
                      </div>
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={[
                              {
                                name: 'Commits',
                                value:
                                  selectedReport.metrics?.commits?.total || 0,
                              },
                              {
                                name: 'PRs',
                                value:
                                  selectedReport.metrics?.pullRequests
                                    ?.created || 0,
                              },
                              {
                                name: 'Issues Fixed',
                                value:
                                  selectedReport.metrics?.issues?.fixed || 0,
                              },
                              {
                                name: 'Issues Open',
                                value:
                                  selectedReport.metrics?.issues?.stillOpen ||
                                  0,
                              },
                            ]}
                          >
                            <CartesianGrid
                              strokeDasharray="3 3"
                              stroke="#374151"
                            />
                            <XAxis dataKey="name" stroke="#FFFFFF" />
                            <YAxis stroke="#FFFFFF" />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: '#222E35',
                                border: '1px solid #374151',
                                borderRadius: '8px',
                                color: '#FFFFFF',
                              }}
                            />
                            <Bar dataKey="value" fill="#00A884" />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>

                  {/* Insights Section */}
                  {selectedReport.insights &&
                    selectedReport.insights.length > 0 && (
                      <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-lg p-5 border border-whatsapp-gray/30">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
                            <TrendingUp className="h-5 w-5 text-whatsapp-primaryGreen" />
                          </div>
                          <h3 className="text-lg font-semibold text-white">
                            Key Insights
                          </h3>
                        </div>
                        <div className="space-y-3">
                          {selectedReport.insights.map((insight, index) => (
                            <div
                              key={index}
                              className="flex items-start gap-3 p-3 bg-whatsapp-gray/30 rounded-lg border border-whatsapp-secondaryGreen/20"
                            >
                              <CheckCircle2 className="h-5 w-5 text-whatsapp-primaryGreen mt-0.5 flex-shrink-0" />
                              <p className="text-gray-300 text-sm leading-relaxed">
                                {insight}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  {/* Suggestions Section */}
                  {selectedReport.suggestions &&
                    selectedReport.suggestions.length > 0 && (
                      <div className="bg-gradient-to-br from-amber-500/20 to-whatsapp-gray/70 rounded-lg p-5 border border-amber-500/30">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="bg-amber-500/20 p-2 rounded-lg">
                            <TrendingUp className="h-5 w-5 text-amber-400" />
                          </div>
                          <h3 className="text-lg font-semibold text-white">
                            Improvement Suggestions
                          </h3>
                        </div>
                        <div className="space-y-3">
                          {selectedReport.suggestions.map(
                            (suggestion, index) => (
                              <div
                                key={index}
                                className="flex items-start gap-3 p-3 bg-whatsapp-gray/30 rounded-lg border border-amber-500/20"
                              >
                                <TrendingUp className="h-5 w-5 text-amber-400 mt-0.5 flex-shrink-0" />
                                <p className="text-gray-300 text-sm leading-relaxed">
                                  {suggestion}
                                </p>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-400">No report data available</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
