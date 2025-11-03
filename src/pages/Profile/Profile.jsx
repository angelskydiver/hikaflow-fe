import { ArrowLeft, Calendar, Loader } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import WeeklyReportCard from '../../components/Reports/WeeklyReportCard';
import {
  getContributorWeeklyReport,
  getReportHistory,
} from '../../service/reports';
import { useOrganizationStore } from '../../store/organization';
import { useUserStore } from '../../store/user';

const Profile = () => {
  const navigate = useNavigate();
  const { account } = useUserStore();
  const { organizationId } = useOrganizationStore();
  const [report, setReport] = useState(null);
  const [reportHistory, setReportHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedWeek, setSelectedWeek] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const accountId = account?.id || localStorage.getItem('accountId');
    if (accountId && organizationId) {
      fetchLatestReport();
      fetchReportHistory();
    }
  }, [account?.id, organizationId]);

  const fetchLatestReport = async () => {
    const accountId = account?.id || localStorage.getItem('accountId');
    if (!accountId || !organizationId) return;

    try {
      setLoading(true);
      setError(null);
      // Get last 15 days report (default)
      const lastWeek = new Date();
      lastWeek.setDate(lastWeek.getDate() - 15);

      const accountId = account?.id || localStorage.getItem('accountId');
      const response = await getContributorWeeklyReport(accountId, {
        organizationId,
        startDate: lastWeek.toISOString(),
      });

      if (response && response.data) {
        setReport(response.data);
        setSelectedWeek(response.data);
      }
    } catch (err) {
      console.error('Error fetching report:', err);
      setError('Failed to load report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchReportHistory = async () => {
    const accountId = account?.id || localStorage.getItem('accountId');
    if (!accountId || !organizationId) return;

    try {
      const response = await getReportHistory({
        organizationId,
        reportType: 'CONTRIBUTOR',
        accountId: accountId,
        limit: 10,
      });

      if (response && response.data) {
        setReportHistory(response.data || []);
      }
    } catch (err) {
      console.error('Error fetching report history:', err);
    }
  };

  const loadReportForWeek = async (weekReport) => {
    try {
      setLoading(true);
      setError(null);

      if (weekReport.reportData) {
        setReport(weekReport.reportData);
        setSelectedWeek(weekReport);
      }
    } catch (err) {
      console.error('Error loading report:', err);
      setError('Failed to load report. Please try again.');
    } finally {
      setLoading(false);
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
        <h1 className="text-2xl font-bold text-white">My Weekly Reports</h1>
        <div className="w-[120px]"></div> {/* Spacer for centering */}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6 scroll-bar">
        {loading && !report ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <Loader className="h-8 w-8 text-whatsapp-primaryGreen animate-spin mx-auto mb-4" />
              <p className="text-gray-400">Loading your report...</p>
            </div>
          </div>
        ) : error ? (
          <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-6 text-center">
            <p className="text-red-400">{error}</p>
            <button
              onClick={fetchLatestReport}
              className="mt-4 px-4 py-2 bg-whatsapp-primaryGreen text-white rounded-lg hover:bg-whatsapp-primaryGreen/80 transition-colors"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            {/* Current Report */}
            {report && (
              <div>
                <WeeklyReportCard report={report} reportType="CONTRIBUTOR" />
              </div>
            )}

            {/* Report History */}
            {reportHistory.length > 0 && (
              <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/50 to-whatsapp-gray/70 rounded-lg p-6 border border-whatsapp-gray/30">
                <div className="flex items-center gap-3 mb-6">
                  <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
                    <Calendar className="h-5 w-5 text-whatsapp-primaryGreen" />
                  </div>
                  <h2 className="text-xl font-semibold text-white">
                    Previous Reports
                  </h2>
                </div>

                <div className="space-y-3">
                  {reportHistory.map((weekReport, index) => {
                    const isSelected =
                      selectedWeek?.id === weekReport.id ||
                      (index === 0 && !selectedWeek);
                    return (
                      <button
                        key={weekReport.id}
                        onClick={() => loadReportForWeek(weekReport)}
                        className={`w-full text-left p-4 rounded-lg border transition-all ${
                          isSelected
                            ? 'bg-whatsapp-primaryGreen/20 border-whatsapp-primaryGreen/50'
                            : 'bg-whatsapp-gray/30 border-whatsapp-gray/30 hover:bg-whatsapp-secondaryGreen/20'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-white font-medium">
                              {formatWeekRange(
                                weekReport.periodStart,
                                weekReport.periodEnd
                              )}
                            </p>
                            <p className="text-gray-400 text-sm mt-1">
                              {new Date(
                                weekReport.createdAt
                              ).toLocaleDateString()}
                            </p>
                          </div>
                          {isSelected && (
                            <div className="bg-whatsapp-primaryGreen/30 px-3 py-1 rounded-full">
                              <span className="text-whatsapp-primaryGreen text-sm font-medium">
                                Current
                              </span>
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {reportHistory.length === 0 && (
                  <p className="text-gray-400 text-center py-8">
                    No previous reports available
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Profile;
