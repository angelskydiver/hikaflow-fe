import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Code,
  FileText,
  GitPullRequestArrow,
  PieChart,
  Shield,
  Sparkles,
  TestTube,
  User,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDocumentationStore } from '../../store/documentation';

// Custom CSS for animations and styles
const styles = `
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  
  @keyframes expandDown {
    from { max-height: 0; opacity: 0; }
    to { max-height: 1000px; opacity: 1; }
  }
  
  @keyframes twinkle {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.6; }
  }
  
  .animate-fadeIn {
    animation: fadeIn 0.5s ease-in-out;
  }
  
  .animate-expandDown {
    animation: expandDown 0.4s ease-out;
    overflow: hidden;
  }
  
  .animate-twinkle {
    animation: twinkle 2s infinite;
  }
  
  .shadow-glow {
    box-shadow: 0 0 10px rgba(37, 211, 102, 0.4);
  }
  
  .shadow-glow-soft {
    box-shadow: 0 0 15px rgba(37, 211, 102, 0.2);
  }
  
  .shadow-soft {
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
  
  .custom-scrollbar::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }
  
  .custom-scrollbar::-webkit-scrollbar-track {
    background: rgba(37, 211, 102, 0.1);
    border-radius: 4px;
  }
  
  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(37, 211, 102, 0.4);
    border-radius: 4px;
  }
  
  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: rgba(37, 211, 102, 0.6);
  }
`;

// Skeleton loading component
const SkeletonLoader = ({ type = 'default' }) => {
  const pulse = 'animate-pulse bg-whatsapp-secondaryGreen/30 rounded';

  switch (type) {
    case 'panel':
      return (
        <div className="bg-gradient-to-r from-whatsapp-secondaryGreen/10 to-whatsapp-gray/10 border border-whatsapp-secondaryGreen/20 rounded-lg overflow-hidden p-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className={`${pulse} h-5 w-5`}></div>
              <div className={`${pulse} h-6 w-48`}></div>
            </div>
            <div className={`${pulse} h-5 w-5 rounded-full`}></div>
          </div>
        </div>
      );
    case 'detail':
      return (
        <div className="bg-gradient-to-r from-whatsapp-secondaryGreen/10 to-whatsapp-gray/10 border border-whatsapp-secondaryGreen/20 rounded-lg overflow-hidden p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className={`${pulse} h-5 w-5`}></div>
            <div className={`${pulse} h-7 w-60`}></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
            <div className={`${pulse} h-32 rounded-lg`}></div>
            <div className={`${pulse} h-32 rounded-lg`}></div>
          </div>
          <div className={`${pulse} h-20 w-full rounded-lg`}></div>
        </div>
      );
    case 'summary':
      return (
        <div className="bg-gradient-to-r from-whatsapp-secondaryGreen/10 to-whatsapp-gray/10 border border-whatsapp-secondaryGreen/20 rounded-lg p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <div className={`${pulse} h-5 w-5`}></div>
            <div className={`${pulse} h-7 w-44`}></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className={`${pulse} h-20 rounded-lg`}></div>
            <div className={`${pulse} h-20 rounded-lg`}></div>
            <div className={`${pulse} h-20 rounded-lg`}></div>
          </div>
          <div className={`${pulse} h-16 w-full rounded-lg`}></div>
        </div>
      );
    default:
      return <div className={`${pulse} h-10 w-full`}></div>;
  }
};

// Add new chart components
const ImpactSeverityChart = ({ data }) => {
  const severityData = data.reduce((acc, flow) => {
    acc[flow.impactSeverity] = (acc[flow.impactSeverity] || 0) + 1;
    return acc;
  }, {});

  const total = Object.values(severityData).reduce((sum, val) => sum + val, 0);
  const colors = {
    HIGH: '#ef4444',
    MEDIUM: '#f59e0b',
    LOW: '#10b981',
  };

  return (
    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/80 backdrop-blur-sm border border-whatsapp-secondaryGreen/50 rounded-lg p-4 shadow-md">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-semibold text-white flex items-start gap-2">
          <PieChart className="h-5 w-5 text-whatsapp-primaryGreen" />
          Impact Severity Distribution
        </h4>
      </div>

      <div className="flex items-center justify-center mb-4">
        <svg
          width="120"
          height="120"
          viewBox="0 0 120 120"
          className="transform -rotate-90"
        >
          {Object.entries(severityData).map(([severity, count], index) => {
            const percentage = (count / total) * 100;
            const circumference = 2 * Math.PI * 45;
            const strokeDasharray = `${
              (percentage / 100) * circumference
            } ${circumference}`;
            const strokeDashoffset = -Object.entries(severityData)
              .slice(0, index)
              .reduce((acc, [, c]) => acc + (c / total) * circumference, 0);

            return (
              <circle
                key={severity}
                cx="60"
                cy="60"
                r="45"
                fill="none"
                stroke={colors[severity]}
                strokeWidth="8"
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500 hover:stroke-8"
              />
            );
          })}
        </svg>
      </div>

      <div className="space-y-2">
        {Object.entries(severityData).map(([severity, count]) => (
          <div key={severity} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: colors[severity] }}
              />
              <span className="text-sm text-gray-300">{severity}</span>
            </div>
            <div className="text-sm text-white font-medium">
              {count} ({Math.round((count / total) * 100)}%)
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const ComponentImpactChart = ({ data }) => {
  const componentData = {};
  data.forEach((flow) => {
    flow.affectedComponents.forEach((component) => {
      componentData[component] = (componentData[component] || 0) + 1;
    });
  });

  const sortedComponents = Object.entries(componentData)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 6);

  const maxCount = Math.max(...Object.values(componentData));

  return (
    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/80 backdrop-blur-sm border border-whatsapp-secondaryGreen/50 rounded-lg p-4 shadow-md">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-semibold text-white flex items-start gap-2">
          <BarChart3 className="h-5 w-5 text-whatsapp-primaryGreen" />
          Component Impact Frequency
        </h4>
      </div>

      <div className="space-y-3">
        {sortedComponents.map(([component, count], index) => (
          <div key={component} className="flex items-center gap-3">
            <div
              className="w-24 text-xs text-gray-300 truncate"
              title={component}
            >
              {component}
            </div>
            <div className="flex-1 bg-whatsapp-gray/50 rounded-full h-2">
              <div
                className="h-2 rounded-full bg-gradient-to-r from-whatsapp-primaryGreen to-whatsapp-secondaryGreen transition-all duration-500"
                style={{ width: `${(count / maxCount) * 100}%` }}
              />
            </div>
            <div className="w-8 text-xs text-gray-300 text-right">{count}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const BreakageStatusChart = ({ data }) => {
  const statusData = {};

  // Define valid statuses we want to show
  const validStatuses = [
    'WILL_BREAK',
    'MIGHT_BREAK',
    'WILL_WORK',
    'INCOMPATIBLE',
    'COMPATIBLE',
    'HIGH',
    'MEDIUM',
    'LOW',
    'CRITICAL',
    'WARNING',
    'INFO',
  ];

  data.forEach((item) => {
    const status = item.breakageStatus || item.compatibilityStatus;

    // Only include valid, meaningful statuses
    if (status && validStatuses.includes(status.toUpperCase())) {
      const normalizedStatus = status.toUpperCase();
      statusData[normalizedStatus] = (statusData[normalizedStatus] || 0) + 1;
    }
  });

  const colors = {
    WILL_BREAK: '#ef4444', // Red - Critical
    MIGHT_BREAK: '#f59e0b', // Orange - Warning
    WILL_WORK: '#10b981', // Green - Safe
    INCOMPATIBLE: '#ef4444', // Red - Critical
    COMPATIBLE: '#10b981', // Green - Safe
    HIGH: '#ef4444', // Red - High risk
    MEDIUM: '#f59e0b', // Orange - Medium risk
    LOW: '#10b981', // Green - Low risk
    CRITICAL: '#dc2626', // Dark red - Critical
    WARNING: '#f59e0b', // Orange - Warning
    INFO: '#3b82f6', // Blue - Info
  };

  // If no valid data, show a message
  if (Object.keys(statusData).length === 0) {
    return (
      <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/80 backdrop-blur-sm border border-whatsapp-secondaryGreen/50 rounded-lg p-4 shadow-md">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-lg font-semibold text-white flex items-start gap-2">
            <Shield className="h-5 w-5 text-whatsapp-primaryGreen" />
            Breakage Risk Analysis
          </h4>
        </div>
        <div className="text-center py-4">
          <p className="text-gray-400 text-sm">No breakage data available</p>
          <p className="text-gray-500 text-xs mt-1">
            Check the analysis results for more details
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/80 backdrop-blur-sm border border-whatsapp-secondaryGreen/50 rounded-lg p-4 shadow-md">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-semibold text-white flex items-start gap-2">
          <Shield className="h-5 w-5 text-whatsapp-primaryGreen" />
          Breakage Risk Analysis
        </h4>
        <div className="text-right">
          <div className="text-sm text-gray-400">Total Issues</div>
          <div className="text-lg font-bold text-white">
            {Object.values(statusData).reduce((sum, count) => sum + count, 0)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {Object.entries(statusData).map(([status, count]) => {
          // Create more readable status names
          const getStatusDisplayName = (status) => {
            const statusMap = {
              WILL_BREAK: 'Will Break',
              MIGHT_BREAK: 'Might Break',
              WILL_WORK: 'Will Work',
              INCOMPATIBLE: 'Incompatible',
              COMPATIBLE: 'Compatible',
              HIGH: 'High Risk',
              MEDIUM: 'Medium Risk',
              LOW: 'Low Risk',
              CRITICAL: 'Critical',
              WARNING: 'Warning',
              INFO: 'Info',
            };
            return statusMap[status] || status.replace('_', ' ');
          };

          const getStatusIcon = (status) => {
            if (
              status.includes('BREAK') ||
              status === 'CRITICAL' ||
              status === 'HIGH'
            ) {
              return '⚠️';
            } else if (
              status.includes('MIGHT') ||
              status === 'WARNING' ||
              status === 'MEDIUM'
            ) {
              return '⚡';
            } else if (
              status.includes('WORK') ||
              status === 'COMPATIBLE' ||
              status === 'LOW'
            ) {
              return '✅';
            }
            return 'ℹ️';
          };

          return (
            <div
              key={status}
              className="bg-whatsapp-gray/30 rounded-lg p-3 border border-whatsapp-secondaryGreen/30 hover:bg-whatsapp-secondaryGreen/40 transition-all duration-200"
            >
              <div className="flex items-center gap-2 mb-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: colors[status] }}
                />
                <span className="text-xs text-gray-300 font-medium">
                  {getStatusDisplayName(status)}
                </span>
                <span className="text-xs">{getStatusIcon(status)}</span>
              </div>
              <div className="text-lg font-bold text-white">{count}</div>
              <div className="text-xs text-gray-400">
                {count === 1 ? 'item' : 'items'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const TestCoverageChart = ({ data }) => {
  const willCatch = data.filter((test) => test.willCatchBreakage).length;
  const wontCatch = data.length - willCatch;
  const coveragePercentage =
    data.length > 0 ? Math.round((willCatch / data.length) * 100) : 0;

  return (
    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/80 backdrop-blur-sm border border-whatsapp-secondaryGreen/50 rounded-lg p-4 shadow-md">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-semibold text-white flex items-start gap-2">
          <TestTube className="h-5 w-5 text-whatsapp-primaryGreen" />
          Test Coverage Analysis
        </h4>
      </div>

      <div className="text-center mb-4">
        <div className="text-3xl font-bold text-white mb-1">
          {coveragePercentage}%
        </div>
        <div className="text-sm text-gray-400">Coverage Effectiveness</div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="text-sm text-gray-300">Will Catch Breakage</span>
          </div>
          <span className="text-sm text-white font-medium">{willCatch}</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <span className="text-sm text-gray-300">Won't Catch Breakage</span>
          </div>
          <span className="text-sm text-white font-medium">{wontCatch}</span>
        </div>

        <div className="w-full bg-whatsapp-gray/50 rounded-full h-2">
          <div
            className="h-2 rounded-full bg-gradient-to-r from-whatsapp-primaryGreen to-whatsapp-secondaryGreen transition-all duration-500"
            style={{ width: `${coveragePercentage}%` }}
          />
        </div>
      </div>
    </div>
  );
};

const ImpactAnalysisDetailModal = ({ visible, onClose, reportId }) => {
  const { impactReportDetail } = useDocumentationStore();
  const [activeTab, setActiveTab] = useState('impactedFlows');
  const [openPanels, setOpenPanels] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Set first panel of each section to be open by default
    if (impactReportDetail) {
      const initialOpenState = {};

      if (impactReportDetail.impactedFlows?.length) {
        initialOpenState[`impactedFlows-0`] = true;
      }

      if (impactReportDetail.testCases?.length) {
        initialOpenState[`testCases-0`] = true;
      }

      setOpenPanels(initialOpenState);

      // Simulate loading state for smooth transition
      const timer = setTimeout(() => {
        setLoading(false);
      }, 800);

      // When modal opens, prevent body scrolling
      document.body.style.overflow = 'hidden';

      return () => {
        clearTimeout(timer);
        document.body.style.overflow = 'auto';
      };
    }

    // Cleanup function to restore body scrolling when modal closes
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [impactReportDetail]);

  // Add style tag for custom animations and effects
  useEffect(() => {
    // Create style element and append styles
    const styleEl = document.createElement('style');
    styleEl.id = 'impact-analysis-modal-styles';
    styleEl.innerHTML = styles;
    document.head.appendChild(styleEl);

    // Clean up on unmount
    return () => {
      const existingStyle = document.getElementById(
        'impact-analysis-modal-styles'
      );
      if (existingStyle) {
        existingStyle.remove();
      }
    };
  }, []);

  if (!visible) return null;

  const togglePanel = (section, index) => {
    setOpenPanels((prev) => ({
      ...prev,
      [`${section}-${index}`]: !prev[`${section}-${index}`],
    }));
  };

  const getSeverityColor = (severity) => {
    const colorMap = {
      HIGH: 'bg-red-500',
      MEDIUM: 'bg-yellow-500',
      LOW: 'bg-green-500',
    };
    return colorMap[severity] || 'bg-blue-500';
  };

  const getBreakageStatusColor = (status) => {
    const colorMap = {
      WILL_BREAK: 'bg-red-500',
      MIGHT_BREAK: 'bg-yellow-500',
      WONT_BREAK: 'bg-green-500',
      INCOMPATIBLE: 'bg-red-500',
      COMPATIBLE: 'bg-green-500',
    };
    return colorMap[status] || 'bg-blue-500';
  };

  const getBreakageStatusTextColor = (status) => {
    const colorMap = {
      WILL_BREAK: 'text-red-500',
      MIGHT_BREAK: 'text-yellow-500',
      WONT_BREAK: 'text-green-500',
      INCOMPATIBLE: 'text-red-500',
      COMPATIBLE: 'text-green-500',
    };
    return colorMap[status] || 'text-blue-500';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'WILL_BREAK':
      case 'INCOMPATIBLE':
        return AlertTriangle;
      case 'MIGHT_BREAK':
        return AlertTriangle;
      case 'WONT_BREAK':
      case 'COMPATIBLE':
        return Check;
      default:
        return Activity;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const renderSummarySection = () => (
    <div className="space-y-6 mb-8">
      {/* Enhanced Summary Header */}
      <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/80 backdrop-blur-sm border border-whatsapp-secondaryGreen/50 rounded-lg p-6 shadow-md transition-all duration-300 hover:border-whatsapp-secondaryGreen/60">
        <h4 className="text-lg sm:text-xl font-semibold text-whatsapp-primaryGreen mb-4 flex items-center gap-2">
          <Sparkles className="h-5 w-5 animate-twinkle" />
          Impact Analysis Overview
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-whatsapp-gray/30 p-4 rounded-lg border border-whatsapp-secondaryGreen/30 hover:bg-whatsapp-secondaryGreen/40 transition-all duration-200">
            <div className="flex items-center gap-2 mb-2">
              <GitPullRequestArrow className="h-4 w-4 text-whatsapp-primaryGreen" />
              <span className="text-gray-400 text-sm">Pull Request</span>
            </div>
            <span className="text-2xl text-white font-bold">
              #{impactReportDetail.prNumber}
            </span>
            <div className="text-xs text-gray-400 mt-1">
              {impactReportDetail.repositoryName}
            </div>
          </div>

          <div className="bg-whatsapp-gray/30 p-4 rounded-lg border border-whatsapp-secondaryGreen/30 hover:bg-whatsapp-secondaryGreen/40 transition-all duration-200">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="h-4 w-4 text-whatsapp-primaryGreen" />
              <span className="text-gray-400 text-sm">Created</span>
            </div>
            <span className="text-2xl text-white font-bold">
              {formatDate(impactReportDetail.createdAt)}
            </span>
            <div className="text-xs text-gray-400 mt-1">Analysis Date</div>
          </div>

          <div className="bg-whatsapp-gray/30 p-4 rounded-lg border border-whatsapp-secondaryGreen/30 hover:bg-whatsapp-secondaryGreen/40 transition-all duration-200">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="h-4 w-4 text-whatsapp-primaryGreen" />
              <span className="text-gray-400 text-sm">Status</span>
            </div>
            <span className="text-2xl text-white font-bold">
              {impactReportDetail.status}
            </span>
            <div className="text-xs text-gray-400 mt-1">Current State</div>
          </div>
        </div>

        {/* <div className="bg-whatsapp-gray/20 p-4 rounded-lg border border-whatsapp-secondaryGreen/30">
          <h5 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Summary
          </h5>
          <p className="text-gray-300 leading-relaxed">
            {impactReportDetail.summary}
          </p>
        </div> */}
      </div>

      {/* Interactive Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-4">
        {impactReportDetail.impactedFlows?.length > 0 && (
          <ImpactSeverityChart data={impactReportDetail.impactedFlows} />
        )}

        {impactReportDetail.impactedFlows?.length > 0 && (
          <ComponentImpactChart data={impactReportDetail.impactedFlows} />
        )}

        {(impactReportDetail.impactedFlows?.length > 0 ||
          impactReportDetail.changedBehavior?.length > 0) && (
          <BreakageStatusChart
            data={[
              ...(impactReportDetail.impactedFlows || []),
              ...(impactReportDetail.changedBehavior?.flatMap(
                (b) => b.invocations || []
              ) || []),
            ]}
          />
        )}

        {impactReportDetail.testCases?.length > 0 && (
          <TestCoverageChart data={impactReportDetail.testCases} />
        )}
      </div>
    </div>
  );

  const renderImpactedFlows = () => (
    <div className="space-y-4">
      {impactReportDetail.impactedFlows?.map((flow, index) => (
        <div
          key={index}
          className="bg-gradient-to-r from-whatsapp-secondaryGreen/20 to-whatsapp-gray/20 border border-whatsapp-secondaryGreen/30 rounded-lg overflow-hidden backdrop-blur-sm shadow-soft transition-all duration-300 hover:shadow-glow-soft"
        >
          <div
            className="flex items-center justify-between p-4 cursor-pointer hover:bg-whatsapp-secondaryGreen/40 transition-all duration-200"
            onClick={() => togglePanel('impactedFlows', index)}
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <span className="font-semibold text-sm sm:text-base text-white">
                {flow.flowName}
              </span>
              <div className="flex gap-2">
                <span
                  className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${getSeverityColor(
                    flow.impactSeverity
                  )} text-white shadow-soft`}
                >
                  {flow.impactSeverity}
                </span>
                <span
                  className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${getBreakageStatusColor(
                    flow.breakageStatus
                  )} text-white shadow-soft`}
                >
                  {(() => {
                    const StatusIcon = getStatusIcon(flow.breakageStatus);
                    return (
                      <StatusIcon
                        className={`h-4 w-4 ${getBreakageStatusTextColor(
                          flow.breakageStatus
                        )}`}
                      />
                    );
                  })()}
                  <span>{flow.breakageStatus?.replace(/_/g, ' ')}</span>
                </span>
              </div>
            </div>
            <div className="transition-transform duration-300">
              {openPanels[`impactedFlows-${index}`] ? (
                <ChevronUp className="h-5 w-5 text-white" />
              ) : (
                <ChevronDown className="h-5 w-5 text-white" />
              )}
            </div>
          </div>

          {openPanels[`impactedFlows-${index}`] && (
            <div className="p-5 text-white border-t border-whatsapp-secondaryGreen/30 bg-whatsapp-gray/30 animate-expandDown">
              <p className="text-sm sm:text-base mb-5 leading-relaxed">
                {flow.description}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                <div className="bg-whatsapp-secondaryGreen/20 p-4 rounded-lg border border-whatsapp-secondaryGreen/10 transition-all duration-300 hover:bg-whatsapp-secondaryGreen/30">
                  <span className="font-semibold text-sm sm:text-base block mb-2">
                    Affected Components:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {flow.affectedComponents.map((component, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-whatsapp-secondaryGreen/40 text-white border border-whatsapp-secondaryGreen/30 transition-all duration-200 hover:bg-whatsapp-secondaryGreen/60"
                      >
                        {component}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="bg-whatsapp-secondaryGreen/20 p-4 rounded-lg border border-whatsapp-secondaryGreen/10 transition-all duration-300 hover:bg-whatsapp-secondaryGreen/30">
                  <span className="font-semibold text-sm sm:text-base block mb-2">
                    Breakage Location:
                  </span>
                  <div className="text-sm bg-whatsapp-secondaryGreen/30 p-3 rounded border border-whatsapp-secondaryGreen/20 overflow-x-auto custom-scrollbar">
                    <code>{flow.breakageDetails}</code>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );

  const renderChangedBehavior = () => {
    // Debug logging to see the data structure

    return (
      <div className="space-y-6">
        {impactReportDetail.changedBehavior?.map((behavior, index) => {
          // Debug each behavior item
          return (
            <div
              key={index}
              className="bg-gradient-to-r from-whatsapp-secondaryGreen/20 to-whatsapp-gray/20 border border-whatsapp-secondaryGreen/30 rounded-lg overflow-hidden p-6 backdrop-blur-sm shadow-soft transition-all duration-300 hover:shadow-glow-soft animate-fadeIn"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4">
                <h3 className="text-base sm:text-lg font-semibold text-whatsapp-primaryGreen flex items-center gap-2">
                  <Code className="h-5 w-5" />
                  {behavior.component}
                </h3>
                {behavior.changeType && (
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-500/20 text-blue-300 border border-blue-500/30">
                    {behavior.changeType.replace(/_/g, ' ')}
                  </span>
                )}
              </div>

              {/* Debug Info - Remove in production */}
              {/* {process.env.NODE_ENV === 'development' && (
                <div className="mb-4 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                  <span className="text-xs text-yellow-300 block mb-1">
                    Debug Info:
                  </span>
                  <div className="text-xs text-yellow-200">
                    <div>
                      Has callsites: {behavior.callsites ? 'Yes' : 'No'}
                    </div>
                    <div>
                      Has invocations: {behavior.invocations ? 'Yes' : 'No'}
                    </div>
                    <div>
                      Has signatures:{' '}
                      {behavior.previousSignature && behavior.newSignature
                        ? 'Yes'
                        : 'No'}
                    </div>
                    <div>
                      Change type: {behavior.changeType || 'Not specified'}
                    </div>
                  </div>
                </div>
              )} */}

              {/* Function Signature Changes */}
              {behavior.previousSignature && behavior.newSignature && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="bg-whatsapp-secondaryGreen/20 p-4 rounded-lg border border-whatsapp-secondaryGreen/10 transition-all duration-300 hover:bg-whatsapp-secondaryGreen/30">
                    <span className="font-semibold text-sm sm:text-base text-white block mb-2">
                      Previous Signature:
                    </span>
                    <code className="text-sm text-gray-300 bg-whatsapp-gray/30 p-2 rounded block">
                      {behavior.previousSignature}
                    </code>
                  </div>

                  <div className="bg-whatsapp-secondaryGreen/20 p-4 rounded-lg border border-whatsapp-secondaryGreen/10 transition-all duration-300 hover:bg-whatsapp-secondaryGreen/30">
                    <span className="font-semibold text-sm sm:text-base text-white block mb-2">
                      New Signature:
                    </span>
                    <code className="text-sm text-gray-300 bg-whatsapp-gray/30 p-2 rounded block">
                      {behavior.newSignature}
                    </code>
                  </div>
                </div>
              )}

              {/* Behavior Changes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-whatsapp-secondaryGreen/20 p-4 rounded-lg border border-whatsapp-secondaryGreen/10 transition-all duration-300 hover:bg-whatsapp-secondaryGreen/30">
                  <span className="font-semibold text-sm sm:text-base text-white block mb-2">
                    Previous Behavior:
                  </span>
                  <p className="text-sm text-gray-300">
                    {behavior.previousBehavior}
                  </p>
                </div>

                <div className="bg-whatsapp-secondaryGreen/20 p-4 rounded-lg border border-whatsapp-secondaryGreen/10 transition-all duration-300 hover:bg-whatsapp-secondaryGreen/30">
                  <span className="font-semibold text-sm sm:text-base text-white block mb-2">
                    New Behavior:
                  </span>
                  <p className="text-sm text-gray-300">
                    {behavior.newBehavior}
                  </p>
                </div>
              </div>

              <div className="border-t border-whatsapp-secondaryGreen/30 pt-4">
                <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <GitPullRequestArrow className="h-4 w-4" />
                  Callsites (
                  {behavior.callsites?.length ||
                    behavior.invocations?.length ||
                    0}
                  )
                </h4>
                {/* Show message if no callsite data available */}
                {!behavior.callsites && !behavior.invocations && (
                  <div className="p-4 bg-gray-500/10 border border-gray-500/20 rounded-lg">
                    <p className="text-sm text-gray-400 text-center">
                      No callsite information available. This may be using the
                      legacy format.
                    </p>
                  </div>
                )}

                <div className="space-y-3">
                  {(behavior.callsites || behavior.invocations || [])?.map(
                    (item, i) => {
                      // Debug logging to see what data we're getting

                      // Filter out N/A, Uncertain, and other meaningless statuses
                      const status =
                        item.compatibilityStatus || item.breakageStatus;
                      const validStatuses = [
                        'WILL_BREAK',
                        'MIGHT_BREAK',
                        'WILL_WORK',
                        'INCOMPATIBLE',
                        'COMPATIBLE',
                        'HIGH',
                        'MEDIUM',
                        'LOW',
                        'CRITICAL',
                        'WARNING',
                        'INFO',
                      ];

                      // Skip items with invalid statuses
                      if (
                        status &&
                        !validStatuses.includes(status.toUpperCase()) &&
                        ![
                          'N/A',
                          'Uncertain',
                          'Unknown',
                          'null',
                          'undefined',
                        ].includes(status)
                      ) {
                        return null;
                      }

                      return (
                        <div
                          key={i}
                          className="p-4 bg-whatsapp-gray/20 border border-whatsapp-secondaryGreen/20 rounded-lg transition-all duration-300 hover:bg-whatsapp-gray/30"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3">
                            <div className="flex items-center gap-2 mb-2 sm:mb-0">
                              <FileText className="h-4 w-4 text-gray-400" />
                              <span className="font-semibold text-sm text-white">
                                {item.file}
                              </span>
                              <span className="text-xs text-gray-400">
                                Line {item.line}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              {item.confidence && (
                                <span className="px-2 py-1 rounded-full text-xs bg-gray-500/20 text-gray-300">
                                  {item.confidence} confidence
                                </span>
                              )}
                              <span
                                className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${getBreakageStatusColor(
                                  item.compatibilityStatus
                                )} text-white shadow-soft`}
                              >
                                {(() => {
                                  const StatusIcon = getStatusIcon(
                                    item.compatibilityStatus
                                  );
                                  return (
                                    <StatusIcon
                                      className={`h-4 w-4 ${getBreakageStatusTextColor(
                                        item.compatibilityStatus
                                      )}`}
                                    />
                                  );
                                })()}
                                <span>
                                  {item.compatibilityStatus?.replace(/_/g, ' ')}
                                </span>
                              </span>
                            </div>
                          </div>

                          {/* Call Code - New format */}
                          {item.callCode && (
                            <div className="mb-3">
                              <span className="text-xs text-gray-400 block mb-1">
                                Call Code:
                              </span>
                              <code className="text-sm text-gray-300 bg-whatsapp-secondaryGreen/20 p-2 rounded block overflow-x-auto">
                                {item.callCode}
                              </code>
                            </div>
                          )}

                          {/* Legacy format - show line info if available */}
                          {!item.callCode && item.line && (
                            <div className="mb-3">
                              <span className="text-xs text-gray-400 block mb-1">
                                Location:
                              </span>
                              <code className="text-sm text-gray-300 bg-whatsapp-secondaryGreen/20 p-2 rounded block">
                                Line {item.line}
                              </code>
                            </div>
                          )}

                          {/* Breakage Reason */}
                          {item.breakageReason && (
                            <div className="mb-3 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                              <span className="text-xs text-red-300 block mb-1">
                                Breakage Reason:
                              </span>
                              <p className="text-sm text-red-200">
                                {item.breakageReason}
                              </p>
                            </div>
                          )}

                          {/* Required Fix */}
                          {item.requiredFix && (
                            <div className="mb-3 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                              <span className="text-xs text-green-300 block mb-1">
                                Required Fix:
                              </span>
                              <code className="text-sm text-green-200 bg-whatsapp-gray/30 p-2 rounded block overflow-x-auto">
                                {item.requiredFix}
                              </code>
                            </div>
                          )}

                          {/* Copy-Paste Ready Fix */}
                          {item.copyPasteCode && (
                            <div className="mb-3 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                              <span className="text-xs text-blue-300 block mb-1">
                                Copy-Paste Ready Fix:
                              </span>
                              <code className="text-sm text-blue-200 bg-whatsapp-gray/30 p-2 rounded block overflow-x-auto">
                                {item.copyPasteCode}
                              </code>
                            </div>
                          )}

                          {/* Import Path */}
                          {item.importPath && (
                            <div className="mb-3">
                              <span className="text-xs text-gray-400 block mb-1">
                                Import Path:
                              </span>
                              <code className="text-sm text-gray-300 bg-whatsapp-secondaryGreen/20 p-2 rounded block">
                                {item.importPath}
                              </code>
                            </div>
                          )}

                          {/* Explanation */}
                          <p className="text-sm text-white">
                            {item.explanation}
                          </p>
                        </div>
                      );
                    }
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderPotentialBreakages = () => (
    <div className="space-y-6">
      {impactReportDetail.potentialBreakages?.map((breakage, index) => (
        <div
          key={index}
          className="bg-gradient-to-r from-whatsapp-secondaryGreen/20 to-whatsapp-gray/20 border border-whatsapp-secondaryGreen/30 rounded-lg overflow-hidden p-6 backdrop-blur-sm shadow-soft transition-all duration-300 hover:shadow-glow-soft animate-fadeIn"
          style={{ animationDelay: `${index * 100}ms` }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4">
            <h3 className="text-base sm:text-lg font-semibold text-whatsapp-primaryGreen mb-2 sm:mb-0 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              <span className="text-white">{breakage.area}</span>
            </h3>
            <span
              className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-sm ${getBreakageStatusColor(
                breakage.breakageStatus
              )} text-white shadow-soft`}
            >
              {(() => {
                const StatusIcon = getStatusIcon(breakage.breakageStatus);
                return (
                  <StatusIcon
                    className={`h-4 w-4 ${getBreakageStatusTextColor(
                      breakage.breakageStatus
                    )}`}
                  />
                );
              })()}
              <span>{breakage.breakageStatus?.replace(/_/g, ' ')}</span>
            </span>
          </div>

          <p className="text-sm sm:text-base text-white mb-6 leading-relaxed bg-whatsapp-secondaryGreen/20 p-4 rounded-lg border border-whatsapp-secondaryGreen/10">
            {breakage.description}
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-whatsapp-secondaryGreen/20 p-4 rounded-lg border border-whatsapp-secondaryGreen/10 transition-all duration-300 hover:bg-whatsapp-secondaryGreen/30">
              <span className="font-semibold text-sm sm:text-base text-white block mb-2">
                Location:
              </span>
              <div className="bg-whatsapp-secondaryGreen/30 p-3 rounded text-sm text-gray-300 font-mono border border-whatsapp-secondaryGreen/20 overflow-x-auto custom-scrollbar">
                {breakage.location}
              </div>
            </div>

            <div className="bg-whatsapp-secondaryGreen/20 p-4 rounded-lg border border-whatsapp-secondaryGreen/10 transition-all duration-300 hover:bg-whatsapp-secondaryGreen/30">
              <span className="font-semibold text-sm sm:text-base text-white block mb-2">
                Evidence:
              </span>
              <p className="text-sm text-gray-300">{breakage.evidence}</p>
            </div>

            <div className="bg-whatsapp-secondaryGreen/20 p-4 rounded-lg border border-whatsapp-secondaryGreen/10 transition-all duration-300 hover:bg-whatsapp-secondaryGreen/30">
              <span className="font-semibold text-sm sm:text-base text-white block mb-2">
                Failure Condition:
              </span>
              <p className="text-sm text-gray-300">
                {breakage.failureCondition}
              </p>
            </div>

            <div className="bg-whatsapp-secondaryGreen/20 p-4 rounded-lg border border-whatsapp-secondaryGreen/10 transition-all duration-300 hover:bg-whatsapp-secondaryGreen/30">
              <span className="font-semibold text-sm sm:text-base text-white block mb-2">
                Mitigation:
              </span>
              <p className="text-sm text-gray-300">{breakage.mitigation}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderTestCases = () => (
    <div className="space-y-4">
      {impactReportDetail.testCases?.map((test, index) => (
        <div
          key={index}
          className="bg-gradient-to-r from-whatsapp-secondaryGreen/20 to-whatsapp-gray/20 border border-whatsapp-secondaryGreen/30 rounded-lg overflow-hidden backdrop-blur-sm shadow-soft transition-all duration-300 hover:shadow-glow-soft"
          style={{ animationDelay: `${index * 100}ms` }}
        >
          <div
            className="flex items-center justify-between p-4 cursor-pointer hover:bg-whatsapp-secondaryGreen/40 transition-all duration-200"
            onClick={() => togglePanel('testCases', index)}
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <span className="font-semibold text-sm sm:text-base text-white">
                {test.testName}
              </span>
              <div className="flex gap-2">
                <span className="flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-blue-500 text-white shadow-soft">
                  <TestTube className="h-3 w-3" />
                  <span>{test.type}</span>
                </span>
                {test.willCatchBreakage ? (
                  <span className="flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-green-500 text-white shadow-soft">
                    <Check className="h-3 w-3" />
                    <span>Will Catch Breakage</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-red-500 text-white shadow-soft">
                    <AlertTriangle className="h-3 w-3" />
                    <span>Won't Catch Breakage</span>
                  </span>
                )}
              </div>
            </div>
            <div className="transition-transform duration-300">
              {openPanels[`testCases-${index}`] ? (
                <ChevronUp className="h-5 w-5 text-white" />
              ) : (
                <ChevronDown className="h-5 w-5 text-white" />
              )}
            </div>
          </div>

          {openPanels[`testCases-${index}`] && (
            <div className="p-5 text-white border-t border-whatsapp-secondaryGreen/30 bg-whatsapp-gray/30 animate-expandDown">
              <p className="text-sm mb-4 leading-relaxed">{test.scenario}</p>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                <div className="bg-whatsapp-secondaryGreen/20 p-4 rounded-lg border border-whatsapp-secondaryGreen/10 transition-all duration-300 hover:bg-whatsapp-secondaryGreen/30">
                  <span className="font-semibold text-sm block mb-2">
                    Test Steps:
                  </span>
                  <ol className="list-decimal list-inside space-y-2">
                    {test.steps.map((step, i) => (
                      <li key={i} className="text-sm text-gray-300">
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="bg-whatsapp-secondaryGreen/20 p-4 rounded-lg border border-whatsapp-secondaryGreen/10 transition-all duration-300 hover:bg-whatsapp-secondaryGreen/30">
                  <span className="font-semibold text-sm block mb-2">
                    Expected Result:
                  </span>
                  <p className="text-sm text-gray-300">{test.expectedResult}</p>
                </div>
              </div>

              {/* Priority */}
              {test.priority && (
                <div className="mb-4">
                  <span className="font-semibold text-sm block mb-2">
                    Priority:
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      test.priority === 'HIGH'
                        ? 'bg-red-500/20 text-red-300'
                        : test.priority === 'MEDIUM'
                        ? 'bg-yellow-500/20 text-yellow-300'
                        : 'bg-green-500/20 text-green-300'
                    }`}
                  >
                    {test.priority}
                  </span>
                </div>
              )}

              {/* Preconditions */}
              {test.preconditions && (
                <div className="mb-4">
                  <span className="font-semibold text-sm block mb-2">
                    Preconditions:
                  </span>
                  <p className="text-sm text-gray-300 bg-whatsapp-secondaryGreen/20 p-3 rounded-lg">
                    {test.preconditions}
                  </p>
                </div>
              )}

              {/* Edge Cases */}
              {test.edgeCases && test.edgeCases.length > 0 && (
                <div className="mb-4">
                  <span className="font-semibold text-sm block mb-2">
                    Edge Cases:
                  </span>
                  <ul className="list-disc list-inside space-y-1">
                    {test.edgeCases.map((edgeCase, i) => (
                      <li key={i} className="text-sm text-gray-300">
                        {edgeCase}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Assertion Points */}
              {test.assertionPoints && test.assertionPoints.length > 0 && (
                <div className="mb-4">
                  <span className="font-semibold text-sm block mb-2">
                    Assertion Points:
                  </span>
                  <ul className="list-disc list-inside space-y-1">
                    {test.assertionPoints.map((assertion, i) => (
                      <li key={i} className="text-sm text-gray-300">
                        {assertion}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Mock Requirements */}
              {test.mockRequirements && test.mockRequirements.length > 0 && (
                <div className="mb-4">
                  <span className="font-semibold text-sm block mb-2">
                    Mock Requirements:
                  </span>
                  <ul className="list-disc list-inside space-y-1">
                    {test.mockRequirements.map((mock, i) => (
                      <li key={i} className="text-sm text-gray-300">
                        {mock}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Automation Complexity */}
              {test.automationComplexity && (
                <div className="mb-4">
                  <span className="font-semibold text-sm block mb-2">
                    Automation Complexity:
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      test.automationComplexity === 'COMPLEX'
                        ? 'bg-red-500/20 text-red-300'
                        : test.automationComplexity === 'MODERATE'
                        ? 'bg-yellow-500/20 text-yellow-300'
                        : 'bg-green-500/20 text-green-300'
                    }`}
                  >
                    {test.automationComplexity}
                  </span>
                </div>
              )}

              {/* Framework */}
              {test.framework && (
                <div className="mb-4">
                  <span className="font-semibold text-sm block mb-2">
                    Testing Framework:
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-500/20 text-blue-300">
                    {test.framework}
                  </span>
                </div>
              )}

              {/* Estimated Time */}
              {test.estimatedTime && (
                <div className="mb-4">
                  <span className="font-semibold text-sm block mb-2">
                    Estimated Implementation Time:
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-500/20 text-purple-300">
                    {test.estimatedTime}
                  </span>
                </div>
              )}

              {/* Code Example */}
              {test.codeExample && (
                <div className="mb-4">
                  <span className="font-semibold text-sm block mb-2">
                    Code Example:
                  </span>
                  <pre className="p-4 bg-whatsapp-secondaryGreen/30 rounded-lg overflow-x-auto text-sm font-mono border border-whatsapp-secondaryGreen/40 custom-scrollbar">
                    <code>{test.codeExample}</code>
                  </pre>
                </div>
              )}

              {/* Copy-Paste Code */}
              {test.copyPasteCode && (
                <div className="mt-4">
                  <span className="font-semibold text-sm block mb-2">
                    Copy-Paste Ready Code:
                  </span>
                  <pre className="p-4 bg-green-500/10 rounded-lg overflow-x-auto text-sm font-mono border border-green-500/20 custom-scrollbar">
                    <code className="text-green-200">{test.copyPasteCode}</code>
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );

  const renderDeveloperReport = () => {
    const report = impactReportDetail.developerReport;

    // Debug logging

    if (!report) {
      return (
        <div className="p-6 text-center">
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
            <p className="text-yellow-300 mb-2">
              Developer Report Not Available
            </p>
            <p className="text-sm text-gray-400">
              The AI analysis did not include a developer report. This may be
              using the legacy format.
            </p>
            <div className="mt-4 text-xs text-gray-500">
              <p>Debug Info:</p>
              <p>Has developerReport: {report ? 'Yes' : 'No'}</p>
              <p>
                Full impactReportDetail keys:{' '}
                {Object.keys(impactReportDetail || {}).join(', ')}
              </p>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {/* Executive Summary */}
        <div className="bg-gradient-to-r from-whatsapp-secondaryGreen/20 to-whatsapp-gray/20 border border-whatsapp-secondaryGreen/30 rounded-lg overflow-hidden p-6 backdrop-blur-sm shadow-soft">
          <h3 className="text-lg font-semibold text-whatsapp-primaryGreen mb-4 flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Executive Summary
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <div className="bg-whatsapp-secondaryGreen/20 p-4 rounded-lg border border-whatsapp-secondaryGreen/10">
              <span className="text-sm text-gray-400 block mb-1">
                Risk Level
              </span>
              <span
                className={`text-lg font-semibold ${
                  report.executiveSummary?.riskLevel === 'CRITICAL'
                    ? 'text-red-400'
                    : report.executiveSummary?.riskLevel === 'HIGH'
                    ? 'text-orange-400'
                    : report.executiveSummary?.riskLevel === 'MEDIUM'
                    ? 'text-yellow-400'
                    : 'text-green-400'
                }`}
              >
                {report.executiveSummary?.riskLevel || 'UNKNOWN'}
              </span>
            </div>

            <div className="bg-whatsapp-secondaryGreen/20 p-4 rounded-lg border border-whatsapp-secondaryGreen/10">
              <span className="text-sm text-gray-400 block mb-1">
                Total Issues
              </span>
              <span className="text-lg font-semibold text-white">
                {report.executiveSummary?.totalIssues || 0}
              </span>
            </div>

            <div className="bg-whatsapp-secondaryGreen/20 p-4 rounded-lg border border-whatsapp-secondaryGreen/10">
              <span className="text-sm text-gray-400 block mb-1">Fix Time</span>
              <span className="text-lg font-semibold text-white">
                {report.executiveSummary?.estimatedFixTime || 'Unknown'}
              </span>
            </div>

            <div className="bg-whatsapp-secondaryGreen/20 p-4 rounded-lg border border-whatsapp-secondaryGreen/10">
              <span className="text-sm text-gray-400 block mb-1">
                Deployment
              </span>
              <span
                className={`text-lg font-semibold ${
                  report.executiveSummary?.deploymentRecommendation === 'SAFE'
                    ? 'text-green-400'
                    : report.executiveSummary?.deploymentRecommendation ===
                      'REVIEW_REQUIRED'
                    ? 'text-yellow-400'
                    : 'text-red-400'
                }`}
              >
                {report.executiveSummary?.deploymentRecommendation || 'UNKNOWN'}
              </span>
            </div>
          </div>

          {report.executiveSummary?.oneLiner && (
            <div className="bg-whatsapp-gray/20 p-4 rounded-lg border border-whatsapp-secondaryGreen/10">
              <span className="text-sm text-gray-400 block mb-1">Summary</span>
              <p className="text-white">{report.executiveSummary.oneLiner}</p>
            </div>
          )}
        </div>

        {/* Immediate Actions */}
        {report.immediateActions && report.immediateActions.length > 0 && (
          <div className="bg-gradient-to-r from-whatsapp-secondaryGreen/20 to-whatsapp-gray/20 border border-whatsapp-secondaryGreen/30 rounded-lg overflow-hidden p-6 backdrop-blur-sm shadow-soft">
            <h3 className="text-lg font-semibold text-whatsapp-primaryGreen mb-4 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Immediate Actions ({report.immediateActions.length})
            </h3>

            <div className="space-y-4">
              {report.immediateActions.map((action, index) => (
                <div
                  key={index}
                  className="bg-whatsapp-gray/20 border border-whatsapp-secondaryGreen/20 rounded-lg p-4"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          action.priority === 'CRITICAL'
                            ? 'bg-red-500/20 text-red-300'
                            : action.priority === 'HIGH'
                            ? 'bg-orange-500/20 text-orange-300'
                            : action.priority === 'MEDIUM'
                            ? 'bg-yellow-500/20 text-yellow-300'
                            : 'bg-green-500/20 text-green-300'
                        }`}
                      >
                        {action.priority}
                      </span>
                      <span className="text-sm text-gray-400">
                        {action.estimatedTime}
                      </span>
                    </div>
                  </div>

                  <h4 className="text-white font-medium mb-2">
                    {action.action}
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                    <div>
                      <span className="text-xs text-gray-400 block mb-1">
                        File
                      </span>
                      <code className="text-sm text-gray-300 bg-whatsapp-secondaryGreen/20 p-2 rounded block">
                        {action.file}:{action.line}
                      </code>
                    </div>
                    <div>
                      <span className="text-xs text-gray-400 block mb-1">
                        Reason
                      </span>
                      <p className="text-sm text-gray-300">{action.reason}</p>
                    </div>
                  </div>

                  {action.currentCode && (
                    <div className="mb-3">
                      <span className="text-xs text-gray-400 block mb-1">
                        Current Code
                      </span>
                      <code className="text-sm text-red-200 bg-red-500/10 p-2 rounded block overflow-x-auto">
                        {action.currentCode}
                      </code>
                    </div>
                  )}

                  {action.requiredChange && (
                    <div className="mb-3">
                      <span className="text-xs text-gray-400 block mb-1">
                        Required Change
                      </span>
                      <code className="text-sm text-green-200 bg-green-500/10 p-2 rounded block overflow-x-auto">
                        {action.requiredChange}
                      </code>
                    </div>
                  )}

                  {action.copyPasteCode && (
                    <div>
                      <span className="text-xs text-gray-400 block mb-1">
                        Copy-Paste Code
                      </span>
                      <code className="text-sm text-white bg-whatsapp-secondaryGreen/30 p-2 rounded block overflow-x-auto">
                        {action.copyPasteCode}
                      </code>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Test Actions */}
        {report.testActions && report.testActions.length > 0 && (
          <div className="bg-gradient-to-r from-whatsapp-secondaryGreen/20 to-whatsapp-gray/20 border border-whatsapp-secondaryGreen/30 rounded-lg overflow-hidden p-6 backdrop-blur-sm shadow-soft">
            <h3 className="text-lg font-semibold text-whatsapp-primaryGreen mb-4 flex items-center gap-2">
              <TestTube className="h-5 w-5" />
              Test Actions ({report.testActions.length})
            </h3>

            <div className="space-y-4">
              {report.testActions.map((test, index) => (
                <div
                  key={index}
                  className="bg-whatsapp-gray/20 border border-whatsapp-secondaryGreen/20 rounded-lg p-4"
                >
                  <h4 className="text-white font-medium mb-2">{test.action}</h4>

                  <div className="space-y-3">
                    {test.command && (
                      <div>
                        <span className="text-xs text-gray-400 block mb-1">
                          Command
                        </span>
                        <code className="text-sm text-white bg-whatsapp-secondaryGreen/30 p-2 rounded block overflow-x-auto">
                          {test.command}
                        </code>
                      </div>
                    )}

                    {test.expectedResult && (
                      <div>
                        <span className="text-xs text-gray-400 block mb-1">
                          Expected Result
                        </span>
                        <p className="text-sm text-gray-300">
                          {test.expectedResult}
                        </p>
                      </div>
                    )}

                    {test.fixCommand && (
                      <div>
                        <span className="text-xs text-gray-400 block mb-1">
                          Fix Command
                        </span>
                        <code className="text-sm text-green-200 bg-green-500/10 p-2 rounded block overflow-x-auto">
                          {test.fixCommand}
                        </code>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Deployment Decision */}
        {report.deploymentDecision && (
          <div className="bg-gradient-to-r from-whatsapp-secondaryGreen/20 to-whatsapp-gray/20 border border-whatsapp-secondaryGreen/30 rounded-lg overflow-hidden p-6 backdrop-blur-sm shadow-soft">
            <h3 className="text-lg font-semibold text-whatsapp-primaryGreen mb-4 flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Deployment Decision
            </h3>

            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-400">Recommendation:</span>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    report.deploymentDecision.recommendation === 'DEPLOY'
                      ? 'bg-green-500/20 text-green-300'
                      : report.deploymentDecision.recommendation === 'REVIEW'
                      ? 'bg-yellow-500/20 text-yellow-300'
                      : 'bg-red-500/20 text-red-300'
                  }`}
                >
                  {report.deploymentDecision.recommendation}
                </span>
              </div>

              {report.deploymentDecision.reason && (
                <div>
                  <span className="text-sm text-gray-400 block mb-1">
                    Reason
                  </span>
                  <p className="text-white">
                    {report.deploymentDecision.reason}
                  </p>
                </div>
              )}

              {report.deploymentDecision.blockingIssues &&
                report.deploymentDecision.blockingIssues.length > 0 && (
                  <div>
                    <span className="text-sm text-gray-400 block mb-1">
                      Blocking Issues
                    </span>
                    <ul className="list-disc list-inside space-y-1">
                      {report.deploymentDecision.blockingIssues.map(
                        (issue, index) => (
                          <li key={index} className="text-sm text-red-300">
                            {issue}
                          </li>
                        )
                      )}
                    </ul>
                  </div>
                )}

              {report.deploymentDecision.riskMitigation && (
                <div>
                  <span className="text-sm text-gray-400 block mb-1">
                    Risk Mitigation
                  </span>
                  <p className="text-sm text-gray-300">
                    {report.deploymentDecision.riskMitigation}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    // Full page modal with backdrop filter for elegance
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/80 backdrop-blur-sm flex flex-col transition-all duration-300 ease-in-out">
      {/* Header with enhanced gradient and animation */}
      <div className="px-6 py-4 bg-gradient-to-r from-whatsapp-secondaryGreen/90 to-whatsapp-gray/90 backdrop-blur-sm flex items-center justify-between border-b border-whatsapp-secondaryGreen/50 shadow-lg animate-fadeIn">
        <div className="flex items-center">
          <button
            onClick={onClose}
            className="mr-4 p-2 bg-whatsapp-secondaryGreen/50 hover:bg-whatsapp-secondaryGreen rounded-full transition-all duration-200 focus:outline-none hover:shadow-glow"
          >
            <ArrowLeft className="h-5 w-5 text-white" />
          </button>
          <div className="flex items-center">
            <Activity className="h-6 w-6 mr-3 text-whatsapp-primaryGreen animate-pulse" />
            <div>
              <h2 className="text-xl font-bold text-white">
                Impact Analysis Details
              </h2>
              <p className="text-sm text-gray-300">
                {loading ? (
                  <span className="animate-pulse bg-whatsapp-secondaryGreen/30 rounded h-4 w-36 inline-block"></span>
                ) : (
                  <>
                    PR #{impactReportDetail.prNumber} -{' '}
                    {impactReportDetail.repositoryName}
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-2 bg-whatsapp-secondaryGreen/50 hover:bg-whatsapp-secondaryGreen rounded-full transition-all duration-200 focus:outline-none hover:shadow-glow"
        >
          <X className="h-5 w-5 text-white" />
        </button>
      </div>

      {/* Content area with scrolling and elegant scrollbar */}
      <div className="flex-1 overflow-auto bg-whatsapp-gray p-6 scroll-bar">
        <div className="container mx-auto max-w-6xl animate-fadeIn">
          {/* Summary section with skeleton loading */}
          {loading ? <SkeletonLoader type="summary" /> : renderSummarySection()}

          {/* Tabs Navigation with glass morphism effect */}
          <div className="bg-gradient-to-r from-whatsapp-secondaryGreen/30 to-whatsapp-gray/30 rounded-lg mb-6 p-1.5 shadow-inner overflow-x-auto backdrop-blur-sm border border-whatsapp-secondaryGreen/20">
            <div className="flex">
              <button
                className={`px-4 py-3 rounded-lg text-sm font-medium sm:text-base transition-all duration-200 flex items-center gap-2
                  ${
                    activeTab === 'impactedFlows'
                      ? 'bg-whatsapp-secondaryGreen text-white shadow-lg'
                      : 'text-gray-400 hover:text-white hover:bg-whatsapp-secondaryGreen/30'
                  }`}
                onClick={() => setActiveTab('impactedFlows')}
              >
                <AlertTriangle className="h-4 w-4" />
                <span>Impacted Flows</span>
                <span className="bg-whatsapp-primaryGreen/20 text-white rounded-full px-2 py-0.5 text-xs ml-1">
                  {loading
                    ? '...'
                    : impactReportDetail.impactedFlows?.length || 0}
                </span>
              </button>

              <button
                className={`px-4 py-3 rounded-lg text-sm font-medium sm:text-base transition-all duration-200 flex items-center gap-2
                  ${
                    activeTab === 'changedBehavior'
                      ? 'bg-whatsapp-secondaryGreen text-white shadow-lg'
                      : 'text-gray-400 hover:text-white hover:bg-whatsapp-secondaryGreen/30'
                  }`}
                onClick={() => setActiveTab('changedBehavior')}
              >
                <Code className="h-4 w-4" />
                <span>Changed Behavior</span>
                <span className="bg-whatsapp-primaryGreen/20 text-white rounded-full px-2 py-0.5 text-xs ml-1">
                  {loading
                    ? '...'
                    : impactReportDetail.changedBehavior?.length || 0}
                </span>
              </button>

              <button
                className={`px-4 py-3 rounded-lg text-sm font-medium sm:text-base transition-all duration-200 flex items-center gap-2
                  ${
                    activeTab === 'potentialBreakages'
                      ? 'bg-whatsapp-secondaryGreen text-white shadow-lg'
                      : 'text-gray-400 hover:text-white hover:bg-whatsapp-secondaryGreen/30'
                  }`}
                onClick={() => setActiveTab('potentialBreakages')}
              >
                <Shield className="h-4 w-4" />
                <span>Potential Breakages</span>
                <span className="bg-whatsapp-primaryGreen/20 text-white rounded-full px-2 py-0.5 text-xs ml-1">
                  {loading
                    ? '...'
                    : impactReportDetail.potentialBreakages?.length || 0}
                </span>
              </button>

              <button
                className={`px-4 py-3 rounded-lg text-sm font-medium sm:text-base transition-all duration-200 flex items-center gap-2
                  ${
                    activeTab === 'testCases'
                      ? 'bg-whatsapp-secondaryGreen text-white shadow-lg'
                      : 'text-gray-400 hover:text-white hover:bg-whatsapp-secondaryGreen/30'
                  }`}
                onClick={() => setActiveTab('testCases')}
              >
                <TestTube className="h-4 w-4" />
                <span>Test Cases</span>
                <span className="bg-whatsapp-primaryGreen/20 text-white rounded-full px-2 py-0.5 text-xs ml-1">
                  {loading ? '...' : impactReportDetail.testCases?.length || 0}
                </span>
              </button>

              {impactReportDetail.developerReport && (
                <button
                  className={`px-4 py-3 rounded-lg text-sm font-medium sm:text-base transition-all duration-200 flex items-center gap-2
                    ${
                      activeTab === 'developerReport'
                        ? 'bg-whatsapp-secondaryGreen text-white shadow-lg'
                        : 'text-gray-400 hover:text-white hover:bg-whatsapp-secondaryGreen/30'
                    }`}
                  onClick={() => setActiveTab('developerReport')}
                >
                  <User className="h-4 w-4" />
                  <span>Developer Report</span>
                  <span className="bg-whatsapp-primaryGreen/20 text-white rounded-full px-2 py-0.5 text-xs ml-1">
                    {impactReportDetail.developerReport?.immediateActions
                      ?.length || 0}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Tab Content with skeleton loading */}
          <div className="transition-all duration-300 ease-in-out">
            {loading ? (
              <div className="space-y-4">
                <SkeletonLoader type="panel" />
                <SkeletonLoader type="panel" />
                <SkeletonLoader type="detail" />
              </div>
            ) : (
              <>
                {activeTab === 'impactedFlows' && renderImpactedFlows()}
                {activeTab === 'changedBehavior' && renderChangedBehavior()}
                {activeTab === 'potentialBreakages' &&
                  renderPotentialBreakages()}
                {activeTab === 'testCases' && renderTestCases()}
                {activeTab === 'developerReport' && renderDeveloperReport()}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Footer with enhanced gradient */}
      <div className="px-6 py-4 bg-gradient-to-r from-whatsapp-secondaryGreen to-whatsapp-gray border-t border-whatsapp-secondaryGreen/50 shadow-lg animate-fadeIn">
        <div className="container mx-auto max-w-6xl flex justify-between items-center">
          <div className="text-sm text-gray-300 flex items-center">
            <Clock className="h-4 w-4 mr-1" />
            Last updated:{' '}
            {loading ? (
              <span className="animate-pulse bg-whatsapp-secondaryGreen/30 rounded h-4 w-24 inline-block ml-1"></span>
            ) : (
              formatDate(impactReportDetail.updatedAt)
            )}
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-whatsapp-primaryGreen hover:bg-opacity-90 text-white rounded transition-all duration-200 hover:shadow-glow"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImpactAnalysisDetailModal;
