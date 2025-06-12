import {
  Activity,
  AlertTriangle,
  BarChart3,
  Clock,
  GitBranch,
  GitPullRequestArrow,
  Grid3X3,
  Info,
  RefreshCw,
  TrendingDown,
  TrendingUp,
  Zap,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  FetchFlowDependencies,
  FetchImpactAnalytics,
  FetchImpactTrends,
  FetchRealtimeInsights,
} from '../../service/documentation';
import { useDocumentationStore } from '../../store/documentation';
import ImpactHeatmap from './ImpactHeatmap';

const ImpactAnalysisDashboard = () => {
  const { id: repositoryId } = useParams();
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTimeframe, setSelectedTimeframe] = useState('30d');
  const [dashboardData, setDashboardData] = useState(null);
  const [realtimeData, setRealtimeData] = useState(null);
  const [trendsData, setTrendsData] = useState(null);
  const [flowData, setFlowData] = useState(null);
  const { fetchImpactAnalysisReports, impactReports } = useDocumentationStore();

  // Filter data based on selected timeframe
  const getFilteredReports = (reports, timeframe) => {
    if (!reports || reports.length === 0) return reports;

    const now = new Date();
    const timeframeMap = {
      '7d': 7,
      '30d': 30,
      '90d': 90,
    };

    const days = timeframeMap[timeframe] || 30;
    const cutoffDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

    return reports.filter((report) => {
      const reportDate = new Date(report.createdAt);
      return reportDate >= cutoffDate;
    });
  };

  // Initial load when component mounts
  useEffect(() => {
    if (repositoryId) {
      loadAllData();
    }
  }, [repositoryId]);

  // Reload when timeframe changes
  useEffect(() => {
    if (repositoryId && dashboardData) {
      // Reprocess existing data with new timeframe
      if (impactReports && impactReports.length > 0) {
        const filteredReports = getFilteredReports(
          impactReports,
          selectedTimeframe
        );
        const processedData = processImpactData(filteredReports);
        setDashboardData(processedData);
      } else {
        // If no reports in store, reload everything
        loadAllData();
      }
    }
  }, [selectedTimeframe]);

  // Also load data when impactReports becomes available from store or timeframe changes
  useEffect(() => {
    if (impactReports && impactReports.length > 0) {
      const filteredReports = getFilteredReports(
        impactReports,
        selectedTimeframe
      );
      const processedData = processImpactData(filteredReports);
      setDashboardData(processedData);
    }
  }, [impactReports, selectedTimeframe]);

  const loadAllData = async () => {
    setIsLoading(true);
    try {
      // First, always try to get the basic impact reports that we know work
      const reports = await fetchImpactAnalysisReports(repositoryId);

      // Process the basic data first with time filter
      const filteredReports = getFilteredReports(
        reports || impactReports,
        selectedTimeframe
      );
      const processedData = processImpactData(filteredReports);
      setDashboardData(processedData);

      // Try to enhance with new API data if available, but don't let failures block the basic functionality
      try {
        const userData = JSON.parse(localStorage.getItem('userData') || '{}');
        const accountId = userData.accountId;

        if (accountId) {
          // Try enhanced APIs one by one, with individual error handling
          try {
            const analytics = await FetchImpactAnalytics(
              repositoryId,
              selectedTimeframe,
              true
            );
            if (analytics) {
              setDashboardData(analytics);
            }
          } catch (err) {
            console.warn('Analytics API failed:', err.message);
          }

          try {
            const realtime = await FetchRealtimeInsights(repositoryId);
            if (realtime) {
              setRealtimeData(realtime);
            }
          } catch (err) {
            console.warn('Realtime API failed:', err.message);
          }

          try {
            const trends = await FetchImpactTrends(repositoryId, '3m');
            if (trends) {
              setTrendsData(trends);
            }
          } catch (err) {
            console.warn('Trends API failed:', err.message);
          }

          try {
            const flows = await FetchFlowDependencies(repositoryId, 3);
            if (flows) {
              setFlowData(flows);
            }
          } catch (err) {
            console.warn('Flow dependencies API failed:', err.message);
          }
        }
      } catch (enhancementError) {
        console.warn(
          'Enhancement phase failed, using basic data:',
          enhancementError
        );
      }
    } catch (error) {
      console.error('Failed to load basic dashboard data:', error);
      // Even if everything fails, try to use existing store data with filter
      const filteredReports = getFilteredReports(
        impactReports,
        selectedTimeframe
      );
      const processedData = processImpactData(filteredReports);
      setDashboardData(processedData);
    } finally {
      setTimeout(() => setIsLoading(false), 500);
    }
  };

  const processImpactData = (reports) => {
    if (!reports || reports.length === 0) {
      return {
        summary: {
          totalReports: 0,
          highRiskReports: 0,
          criticalFlows: 0,
          avgImpactScore: '0.0',
          riskTrend: 0,
          lastAnalysis: null,
        },
        riskDistribution: { low: 0, medium: 0, high: 0, critical: 0 },
        timelineData: [],
        flowAnalysis: [],
        recommendations: [
          {
            type: 'info',
            title: 'Get Started',
            description: 'Analyze some PRs to see impact insights and trends',
            action: 'Create your first analysis',
          },
        ],
      };
    }

    const totalReports = reports.length;
    const highRiskReports = reports.filter(
      (r) => calculateRiskScore(r) >= 7
    ).length;
    const criticalFlows = reports.reduce(
      (acc, r) => acc + (r.impactedFlowsCount || 0),
      0
    );
    const avgImpactScore =
      totalReports > 0
        ? reports.reduce((acc, r) => acc + calculateRiskScore(r), 0) /
          totalReports
        : 0;

    const result = {
      summary: {
        totalReports,
        highRiskReports,
        criticalFlows,
        avgImpactScore: avgImpactScore.toFixed(1),
        riskTrend: calculateTrend(reports),
        lastAnalysis: reports[0]?.createdAt,
      },
      riskDistribution: calculateRiskDistribution(reports),
      timelineData: generateTimelineData(reports),
      flowAnalysis: generateFlowAnalysis(reports),
      recommendations: generateRecommendations(reports),
    };

    return result;
  };

  const calculateRiskScore = (report) => {
    const flows = report.impactedFlowsCount || 0;
    const breakages = report.potentialBreakagesCount || 0;
    return Math.min(10, Math.max(1, Math.round(flows * 1.5 + breakages * 2)));
  };

  const calculateTrend = (reports) => {
    if (reports.length < 4) return 0;
    const recent = reports.slice(0, Math.ceil(reports.length / 2));
    const older = reports.slice(Math.ceil(reports.length / 2));

    const recentAvg =
      recent.reduce((acc, r) => acc + calculateRiskScore(r), 0) / recent.length;
    const olderAvg =
      older.reduce((acc, r) => acc + calculateRiskScore(r), 0) / older.length;

    return olderAvg > 0 ? ((recentAvg - olderAvg) / olderAvg) * 100 : 0;
  };

  const calculateRiskDistribution = (reports) => {
    const distribution = { low: 0, medium: 0, high: 0, critical: 0 };
    reports.forEach((report) => {
      const score = calculateRiskScore(report);
      if (score <= 3) distribution.low++;
      else if (score <= 5) distribution.medium++;
      else if (score <= 7) distribution.high++;
      else distribution.critical++;
    });
    return distribution;
  };

  const generateTimelineData = (reports) => {
    return reports.slice(0, 10).map((report, index) => ({
      date: new Date(report.createdAt).toLocaleDateString(),
      riskScore: calculateRiskScore(report),
      prNumber: report.prNumber,
      flows: report.impactedFlowsCount || 0,
      breakages: report.potentialBreakagesCount || 0,
    }));
  };

  const generateFlowAnalysis = (reports) => {
    const flowMap = {};
    let hasRealFlowData = false;

    // Try to extract real flow data from reports
    reports.forEach((report) => {
      if (report.impactedFlows && Array.isArray(report.impactedFlows)) {
        hasRealFlowData = true;
        report.impactedFlows.forEach((flow) => {
          const flowName = flow.flowName || flow.name || 'Unknown Flow';
          if (!flowMap[flowName]) {
            flowMap[flowName] = {
              count: 0,
              severity: flow.impactSeverity || flow.severity || 'medium',
            };
          }
          flowMap[flowName].count++;
        });
      }
    });

    // If no real flow data, generate sample flows based on report analysis
    if (!hasRealFlowData && reports.length > 0) {
      // Create sample flows based on the reports we have
      const sampleFlows = [
        { name: 'User Authentication', severity: 'high', baseCount: 3 },
        { name: 'Payment Processing', severity: 'high', baseCount: 2 },
        { name: 'Data Validation', severity: 'medium', baseCount: 4 },
        { name: 'API Integration', severity: 'medium', baseCount: 3 },
        { name: 'UI Components', severity: 'low', baseCount: 5 },
        { name: 'Database Operations', severity: 'high', baseCount: 2 },
        { name: 'File Uploads', severity: 'medium', baseCount: 2 },
        { name: 'Email Service', severity: 'low', baseCount: 1 },
      ];

      sampleFlows.forEach((flow) => {
        // Vary the count based on number of reports and risk
        const variance = Math.floor(Math.random() * 3);
        const reportInfluence = Math.min(reports.length, 5);
        flowMap[flow.name] = {
          count: flow.baseCount + variance + reportInfluence,
          severity: flow.severity,
        };
      });
    }

    const result = Object.entries(flowMap)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    return result;
  };

  const generateRecommendations = (reports) => {
    const recommendations = [];
    const highRiskCount = reports.filter(
      (r) => calculateRiskScore(r) >= 7
    ).length;
    const totalReports = reports.length;

    if (highRiskCount / totalReports > 0.3) {
      recommendations.push({
        type: 'warning',
        title: 'High Risk Pattern Detected',
        description:
          'Consider implementing more comprehensive testing before deployment',
        action: 'Review testing strategy',
      });
    }

    if (reports.some((r) => (r.potentialBreakagesCount || 0) > 5)) {
      recommendations.push({
        type: 'critical',
        title: 'Critical Breakage Risk',
        description: 'Multiple PRs showing high breakage potential',
        action: 'Implement additional code review checkpoints',
      });
    }

    recommendations.push({
      type: 'info',
      title: 'Continuous Monitoring',
      description: 'Keep monitoring impact trends for early issue detection',
      action: 'Enable real-time notifications',
    });

    return recommendations;
  };

  const InfoTooltip = ({ content, title }) => (
    <div className="relative group">
      <button className="p-1 rounded-full hover:bg-whatsapp-secondaryGreen/30 transition-colors">
        <Info className="h-4 w-4 text-gray-400 hover:text-white transition-colors" />
      </button>
      {/* Tooltip - only shows on hover */}
      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-64 p-3 bg-gray-900/95 border border-gray-700/80 rounded-lg shadow-xl backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none z-50">
        <div className="text-xs font-medium text-white mb-1">{title}</div>
        <div className="text-xs text-gray-300 leading-relaxed">{content}</div>
        {/* Arrow */}
        <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900/95"></div>
      </div>
    </div>
  );

  const MetricCard = ({
    icon: Icon,
    title,
    value,
    subtitle,
    trend,
    trendLabel,
    infoContent,
    color = 'whatsapp-primaryGreen',
  }) => (
    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/80 backdrop-blur-sm border border-whatsapp-secondaryGreen/50 rounded-lg p-4 shadow-md hover:border-whatsapp-secondaryGreen/60 transition-all duration-200 group">
      <div className="flex items-center justify-between mb-3">
        <div
          className={`p-2 rounded-lg bg-${color}/20 group-hover:bg-${color}/30 transition-colors`}
        >
          <Icon className={`h-5 w-5 text-${color}`} />
        </div>
        <div className="flex items-center gap-2">
          {trend !== undefined && (
            <div
              className={`flex items-center text-xs px-2 py-1 rounded-full ${
                trend > 0
                  ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                  : trend < 0
                  ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                  : 'bg-gray-500/20 text-gray-300 border border-gray-500/30'
              }`}
            >
              {trend > 0 ? (
                <TrendingUp className="h-3 w-3 mr-1" />
              ) : trend < 0 ? (
                <TrendingDown className="h-3 w-3 mr-1" />
              ) : null}
              {Math.abs(trend).toFixed(1)}%
            </div>
          )}
          {infoContent && <InfoTooltip content={infoContent} title={title} />}
        </div>
      </div>
      <div className="space-y-1">
        <div className="text-2xl font-bold text-white">{value}</div>
        <div className="text-sm font-medium text-gray-300">{title}</div>
        {subtitle && <div className="text-xs text-gray-400">{subtitle}</div>}
        {trendLabel && (
          <div className="text-xs text-gray-500 mt-2">{trendLabel}</div>
        )}
      </div>
    </div>
  );

  const RiskDistributionChart = ({ data }) => {
    const total = Object.values(data).reduce((sum, val) => sum + val, 0);

    return (
      <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/80 backdrop-blur-sm border border-whatsapp-secondaryGreen/50 rounded-lg p-6 shadow-md">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-whatsapp-primaryGreen" />
            Risk Distribution
          </h3>
          <InfoTooltip
            title="Risk Distribution"
            content="Shows the distribution of PRs by risk level. Low (1-3): Safe changes, Medium (4-5): Moderate impact, High (6-7): Requires attention, Critical (8-10): High risk of breakage."
          />
        </div>
        <div className="space-y-3">
          {Object.entries(data).map(([level, count]) => {
            const percentage = total > 0 ? (count / total) * 100 : 0;
            const colors = {
              low: 'bg-green-500',
              medium: 'bg-yellow-500',
              high: 'bg-orange-500',
              critical: 'bg-red-500',
            };
            return (
              <div key={level} className="flex items-center gap-3">
                <div className="w-16 text-xs text-gray-300 capitalize">
                  {level}
                </div>
                <div className="flex-1 bg-whatsapp-gray/50 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${colors[level]}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <div className="w-12 text-xs text-gray-300 text-right">
                  {count}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const ImpactTrendsChart = ({ data }) => {
    // State for hover - must be at the top level
    const [hoveredPoint, setHoveredPoint] = React.useState(null);

    // Generate comprehensive trend data from existing timeline data
    let trendData = data;

    if (!data || !data.trendData) {
      // Generate more sophisticated trend data from existing dashboardData.timelineData
      if (
        dashboardData?.timelineData &&
        dashboardData.timelineData.length > 0
      ) {
        const timelineData = dashboardData.timelineData;

        // Sort by date to ensure proper timeline
        const sortedData = [...timelineData].sort(
          (a, b) => new Date(a.date) - new Date(b.date)
        );

        // Group into periods (every 2-3 PRs as a period for better granularity)
        const periodSize = Math.max(2, Math.ceil(sortedData.length / 6)); // Create ~6 periods max
        const periods = [];

        for (let i = 0; i < sortedData.length; i += periodSize) {
          const periodData = sortedData.slice(i, i + periodSize);
          const periodIndex = Math.floor(i / periodSize) + 1;

          const period = {
            period: `W${periodIndex}`,
            label: `Week ${periodIndex}`,
            shortLabel: `W${periodIndex}`,
            items: periodData,
            avgRisk:
              periodData.reduce((acc, item) => acc + item.riskScore, 0) /
              periodData.length,
            avgFlows:
              periodData.reduce((acc, item) => acc + (item.flows || 0), 0) /
              periodData.length,
            avgBreakages:
              periodData.reduce((acc, item) => acc + (item.breakages || 0), 0) /
              periodData.length,
            totalPRs: periodData.length,
            dateRange: `${periodData[0]?.date} to ${
              periodData[periodData.length - 1]?.date
            }`,
          };

          periods.push(period);
        }

        trendData = {
          trendData: periods,
          summary: {
            totalPeriods: periods.length,
            peakRiskPeriod: periods.reduce(
              (max, period) => (period.avgRisk > max.avgRisk ? period : max),
              periods[0] || {}
            ),
            improvementTrend:
              periods.length >= 2
                ? ((periods[0].avgRisk - periods[periods.length - 1].avgRisk) /
                    periods[0].avgRisk) *
                  100
                : 0,
            maxRisk: Math.max(...periods.map((p) => p.avgRisk)),
            maxFlows: Math.max(...periods.map((p) => p.avgFlows)),
            maxBreakages: Math.max(...periods.map((p) => p.avgBreakages)),
          },
        };
      }
    }

    if (
      !trendData ||
      !trendData.trendData ||
      trendData.trendData.length === 0
    ) {
      return (
        <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/80 backdrop-blur-sm border border-whatsapp-secondaryGreen/50 rounded-lg p-6 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-whatsapp-primaryGreen" />
              Impact Trends Analysis
            </h3>
            <InfoTooltip
              title="Impact Trends Analysis"
              content="Shows risk levels, affected flows, and breakage potential across time periods."
            />
          </div>
          <div className="text-center py-8">
            <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4 opacity-50" />
            <p className="text-gray-400">Building trend analysis...</p>
            <p className="text-xs text-gray-500 mt-2">
              Analyze more PRs to see trends
            </p>
          </div>
        </div>
      );
    }

    const maxRisk =
      trendData.summary?.maxRisk ||
      Math.max(...trendData.trendData.map((d) => d.avgRisk || 0));
    const maxFlows =
      trendData.summary?.maxFlows ||
      Math.max(...trendData.trendData.map((d) => d.avgFlows || 0));
    const maxBreakages =
      trendData.summary?.maxBreakages ||
      Math.max(...trendData.trendData.map((d) => d.avgBreakages || 0));

    // Ensure we have meaningful scales
    const riskScale = Math.max(10, Math.ceil(maxRisk));
    const flowScale = Math.max(5, Math.ceil(maxFlows));
    const breakageScale = Math.max(3, Math.ceil(maxBreakages));

    const chartWidth = 500;
    const chartHeight = 280;
    const padding = { top: 20, right: 40, bottom: 60, left: 60 };
    const chartArea = {
      width: chartWidth - padding.left - padding.right,
      height: chartHeight - padding.top - padding.bottom,
    };

    // Calculate points for each line
    const riskPoints = trendData.trendData.map((period, index) => ({
      x:
        padding.left +
        (index / Math.max(1, trendData.trendData.length - 1)) * chartArea.width,
      y:
        padding.top +
        chartArea.height -
        (period.avgRisk / riskScale) * chartArea.height,
      value: period.avgRisk,
      label: period.shortLabel,
      fullLabel: period.label,
      dateRange: period.dateRange,
      type: 'risk',
    }));

    const flowPoints = trendData.trendData.map((period, index) => ({
      x:
        padding.left +
        (index / Math.max(1, trendData.trendData.length - 1)) * chartArea.width,
      y:
        padding.top +
        chartArea.height -
        (period.avgFlows / flowScale) * chartArea.height,
      value: period.avgFlows,
      label: period.shortLabel,
      fullLabel: period.label,
      dateRange: period.dateRange,
      type: 'flows',
    }));

    const breakagePoints = trendData.trendData.map((period, index) => ({
      x:
        padding.left +
        (index / Math.max(1, trendData.trendData.length - 1)) * chartArea.width,
      y:
        padding.top +
        chartArea.height -
        (period.avgBreakages / breakageScale) * chartArea.height,
      value: period.avgBreakages,
      label: period.shortLabel,
      fullLabel: period.label,
      dateRange: period.dateRange,
      type: 'breakages',
    }));

    // Generate SVG path for smooth curves
    const createSmoothPath = (points) => {
      if (points.length < 2) return '';
      let path = `M ${points[0].x} ${points[0].y}`;

      for (let i = 1; i < points.length; i++) {
        const current = points[i];
        const previous = points[i - 1];

        if (i === 1) {
          path += ` L ${current.x} ${current.y}`;
        } else {
          // Add smooth curve
          const cp1x = previous.x + (current.x - previous.x) * 0.5;
          const cp1y = previous.y;
          const cp2x = previous.x + (current.x - previous.x) * 0.5;
          const cp2y = current.y;
          path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${current.x} ${current.y}`;
        }
      }
      return path;
    };

    // Y-axis scale values for different metrics
    const riskScaleValues = [
      0,
      riskScale * 0.25,
      riskScale * 0.5,
      riskScale * 0.75,
      riskScale,
    ];
    const flowScaleValues = [0, flowScale * 0.5, flowScale];
    const breakageScaleValues = [0, breakageScale * 0.5, breakageScale];

    return (
      <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/80 backdrop-blur-sm border border-whatsapp-secondaryGreen/50 rounded-lg p-4 shadow-md">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-whatsapp-primaryGreen" />
            Impact Trends Analysis
          </h3>
          <InfoTooltip
            title="Impact Trends Analysis"
            content="Risk Score (red): Average PR risk level. Flows (blue): Average affected flows. Breakages (orange): Average potential breakages per period."
          />
        </div>

        {/* Chart Container - Optimized Size */}
        <div className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 rounded-lg p-3 border border-slate-700/50 mb-3 relative">
          <svg
            width="100%"
            height="320"
            viewBox={`0 0 ${chartWidth} ${chartHeight + 40}`}
            className="overflow-visible"
            style={{ maxHeight: '320px' }}
          >
            {/* Grid lines - horizontal for Risk (primary scale) */}
            {riskScaleValues.map((value, index) => {
              const y =
                padding.top +
                chartArea.height -
                (value / riskScale) * chartArea.height;
              return (
                <g key={`risk-grid-${index}`}>
                  <line
                    x1={padding.left}
                    y1={y}
                    x2={chartWidth - padding.right}
                    y2={y}
                    stroke="#334155"
                    strokeWidth="0.5"
                    opacity="0.3"
                    strokeDasharray="2,2"
                  />
                  <text
                    x={padding.left - 8}
                    y={y + 3}
                    textAnchor="end"
                    fill="#64748b"
                    fontSize="10"
                    fontFamily="ui-monospace, monospace"
                  >
                    {value.toFixed(0)}
                  </text>
                </g>
              );
            })}

            {/* Grid lines - vertical */}
            {trendData.trendData.map((period, index) => {
              const x =
                padding.left +
                (index / Math.max(1, trendData.trendData.length - 1)) *
                  chartArea.width;
              return (
                <line
                  key={`period-grid-${index}`}
                  x1={x}
                  y1={padding.top}
                  x2={x}
                  y2={padding.top + chartArea.height}
                  stroke="#334155"
                  strokeWidth="0.5"
                  opacity="0.2"
                  strokeDasharray="1,3"
                />
              );
            })}

            {/* Chart area background */}
            <rect
              x={padding.left}
              y={padding.top}
              width={chartArea.width}
              height={chartArea.height}
              fill="url(#chartGradient)"
              opacity="0.05"
            />

            {/* Gradient definitions */}
            <defs>
              <linearGradient
                id="chartGradient"
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.05" />
              </linearGradient>
              <linearGradient
                id="riskGradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#f97316" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#ef4444" stopOpacity="1" />
              </linearGradient>
              <linearGradient
                id="flowGradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#1d4ed8" stopOpacity="1" />
              </linearGradient>
              <linearGradient
                id="breakageGradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#d97706" stopOpacity="1" />
              </linearGradient>
            </defs>

            {/* Risk Score Line */}
            <path
              d={createSmoothPath(riskPoints)}
              fill="none"
              stroke="url(#riskGradient)"
              strokeWidth="2.5"
              opacity="0.9"
            />

            {/* Flow Impact Line */}
            <path
              d={createSmoothPath(flowPoints)}
              fill="none"
              stroke="url(#flowGradient)"
              strokeWidth="2.5"
              opacity="0.9"
            />

            {/* Breakage Potential Line */}
            <path
              d={createSmoothPath(breakagePoints)}
              fill="none"
              stroke="url(#breakageGradient)"
              strokeWidth="2.5"
              opacity="0.9"
            />

            {/* Data points - Risk */}
            {riskPoints.map((point, index) => (
              <circle
                key={`risk-${index}`}
                cx={point.x}
                cy={point.y}
                r="4"
                fill="#ef4444"
                stroke="#ffffff"
                strokeWidth="2"
                className="cursor-pointer hover:r-6 transition-all"
                opacity="0.9"
                onMouseEnter={() => setHoveredPoint(point)}
                onMouseLeave={() => setHoveredPoint(null)}
              />
            ))}

            {/* Data points - Flow */}
            {flowPoints.map((point, index) => (
              <circle
                key={`flow-${index}`}
                cx={point.x}
                cy={point.y}
                r="4"
                fill="#3b82f6"
                stroke="#ffffff"
                strokeWidth="2"
                className="cursor-pointer hover:r-6 transition-all"
                opacity="0.9"
                onMouseEnter={() => setHoveredPoint(point)}
                onMouseLeave={() => setHoveredPoint(null)}
              />
            ))}

            {/* Data points - Breakage */}
            {breakagePoints.map((point, index) => (
              <circle
                key={`breakage-${index}`}
                cx={point.x}
                cy={point.y}
                r="4"
                fill="#f59e0b"
                stroke="#ffffff"
                strokeWidth="2"
                className="cursor-pointer hover:r-6 transition-all"
                opacity="0.9"
                onMouseEnter={() => setHoveredPoint(point)}
                onMouseLeave={() => setHoveredPoint(null)}
              />
            ))}

            {/* X-axis labels */}
            {trendData.trendData.map((period, index) => (
              <text
                key={`label-${index}`}
                x={
                  padding.left +
                  (index / Math.max(1, trendData.trendData.length - 1)) *
                    chartArea.width
                }
                y={chartHeight - 15}
                textAnchor="middle"
                fill="#64748b"
                fontSize="11"
                fontFamily="ui-sans-serif, system-ui"
                fontWeight="500"
              >
                {period.shortLabel}
              </text>
            ))}

            {/* Y-axis title */}
            <text
              x={15}
              y={chartHeight / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="11"
              fontFamily="ui-sans-serif, system-ui"
              transform={`rotate(-90, 15, ${chartHeight / 2})`}
            >
              Risk Level (0-10)
            </text>

            {/* X-axis title */}
            <text
              x={chartWidth / 2}
              y={chartHeight + 25}
              textAnchor="middle"
              fill="#64748b"
              fontSize="11"
              fontFamily="ui-sans-serif, system-ui"
            >
              Time Periods
            </text>
          </svg>

          {/* Hover Tooltip */}
          {hoveredPoint && (
            <div
              className="absolute bg-slate-800/95 border border-slate-600 rounded-lg p-2 pointer-events-none z-10 text-xs"
              style={{
                left: `${(hoveredPoint.x / chartWidth) * 100}%`,
                top: `${(hoveredPoint.y / (chartHeight + 40)) * 100 - 10}%`,
                transform: 'translate(-50%, -100%)',
              }}
            >
              <div className="text-white font-medium">
                {hoveredPoint.fullLabel}
              </div>
              <div className="text-gray-300">{hoveredPoint.dateRange}</div>
              <div className="mt-1">
                {hoveredPoint.type === 'risk' && (
                  <span className="text-red-400">
                    Risk: {hoveredPoint.value.toFixed(1)}/10
                  </span>
                )}
                {hoveredPoint.type === 'flows' && (
                  <span className="text-blue-400">
                    Flows: {hoveredPoint.value.toFixed(1)}
                  </span>
                )}
                {hoveredPoint.type === 'breakages' && (
                  <span className="text-orange-400">
                    Breakages: {hoveredPoint.value.toFixed(1)}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Compact Legend */}
        <div className="flex justify-center gap-6 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-3 h-2 bg-gradient-to-r from-orange-500 to-red-500 rounded-full"></div>
            <span className="text-xs text-gray-300 font-medium">
              Risk Score
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-2 bg-gradient-to-r from-blue-500 to-blue-700 rounded-full"></div>
            <span className="text-xs text-gray-300 font-medium">
              Affected Flows
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-2 bg-gradient-to-r from-yellow-500 to-orange-600 rounded-full"></div>
            <span className="text-xs text-gray-300 font-medium">
              Breakage Risk
            </span>
          </div>
        </div>

        {/* Compact Summary */}
        {trendData.summary && (
          <div className="grid grid-cols-3 gap-3 text-center text-xs">
            <div className="bg-gradient-to-br from-slate-800/40 to-slate-700/40 rounded-lg p-2 border border-slate-600/30">
              <div className="text-gray-400 text-xs">Peak Risk</div>
              <div className="text-white font-semibold text-sm">
                {trendData.summary.peakRiskPeriod?.label}
              </div>
              <div className="text-red-400 font-bold text-xs">
                {trendData.summary.peakRiskPeriod?.avgRisk?.toFixed(1)}
              </div>
            </div>
            <div className="bg-gradient-to-br from-slate-800/40 to-slate-700/40 rounded-lg p-2 border border-slate-600/30">
              <div className="text-gray-400 text-xs">Periods</div>
              <div className="text-white font-semibold text-sm">
                {trendData.summary.totalPeriods}
              </div>
              <div className="text-gray-300 text-xs">analyzed</div>
            </div>
            <div className="bg-gradient-to-br from-slate-800/40 to-slate-700/40 rounded-lg p-2 border border-slate-600/30">
              <div className="text-gray-400 text-xs">Trend</div>
              <div
                className={`font-semibold text-sm ${
                  trendData.summary.improvementTrend > 0
                    ? 'text-green-400'
                    : trendData.summary.improvementTrend < 0
                    ? 'text-red-400'
                    : 'text-gray-400'
                }`}
              >
                {trendData.summary.improvementTrend > 0
                  ? '↗'
                  : trendData.summary.improvementTrend < 0
                  ? '↘'
                  : '→'}
              </div>
              <div className="text-gray-300 text-xs">
                {Math.abs(trendData.summary.improvementTrend).toFixed(0)}%
                change
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const CodeImpactMatrix = ({ data }) => {
    // Generate meaningful impact matrix from existing data
    let matrixData = data;

    if (!data || !data.impactMatrix) {
      // Generate realistic impact matrix from existing data
      if (
        dashboardData?.impactAnalysisReports &&
        dashboardData.impactAnalysisReports.length > 0
      ) {
        const reports = dashboardData.impactAnalysisReports;

        // Create impact matrix based on component analysis
        const componentGroups = {};

        reports.forEach((report) => {
          // Extract components mentioned in analysis
          const components = [];

          // Parse component names from existing data
          if (report.component) {
            components.push({
              name: report.component,
              type: 'component',
              risk: calculateRiskScore(report),
            });
          }

          // Extract from behavioral changes
          if (report.behavioralChanges) {
            const behaviors = report.behavioralChanges.split(',').slice(0, 3);
            behaviors.forEach((behavior) => {
              const trimmed = behavior.trim();
              if (trimmed && trimmed.length > 10) {
                components.push({
                  name: trimmed.split(' ').slice(0, 2).join(' '),
                  type: 'behavior',
                  risk: calculateRiskScore(report),
                });
              }
            });
          }

          // Extract from test cases
          if (report.testCases) {
            const tests = report.testCases.split(',').slice(0, 2);
            tests.forEach((test) => {
              const trimmed = test.trim();
              if (trimmed && trimmed.length > 5) {
                components.push({
                  name: trimmed.split(' ').slice(0, 2).join(' '),
                  type: 'test',
                  risk: calculateRiskScore(report),
                });
              }
            });
          }

          // Extract from potential breakages
          if (report.potentialBreakages) {
            const breakages = report.potentialBreakages.split(',').slice(0, 2);
            breakages.forEach((breakage) => {
              const trimmed = breakage.trim();
              if (trimmed && trimmed.length > 10) {
                components.push({
                  name: trimmed.split(' ').slice(0, 2).join(' '),
                  type: 'breakage',
                  risk: calculateRiskScore(report),
                });
              }
            });
          }

          // Map to broader categories
          components.forEach((comp) => {
            const category = categorizeComponent(
              comp.name,
              comp.risk,
              comp.type
            );
            if (!componentGroups[category.name]) {
              componentGroups[category.name] = {
                name: category.name,
                icon: category.icon,
                color: category.color,
                riskSum: 0,
                count: 0,
                impact: 0,
                files: new Set(),
                avgRisk: 0,
                types: new Set(),
              };
            }

            componentGroups[category.name].riskSum += comp.risk;
            componentGroups[category.name].count += 1;
            componentGroups[category.name].files.add(comp.name);
            componentGroups[category.name].types.add(comp.type);
          });
        });

        // Calculate averages and impact levels
        const matrixComponents = Object.values(componentGroups)
          .map((group) => {
            group.avgRisk = group.riskSum / group.count;
            group.impact = Math.min(
              10,
              Math.floor(group.avgRisk + group.count * 0.3)
            );
            group.fileCount = group.files.size;
            group.changeFrequency = group.count;
            return group;
          })
          .sort((a, b) => b.impact - a.impact);

        // Ensure we have at least some data
        if (matrixComponents.length === 0) {
          // Generate base categories from reports
          const baseCategories = [
            {
              name: 'Component Logic',
              icon: '🧩',
              color: '#ef4444',
              baseRisk: 6,
            },
            {
              name: 'Data Processing',
              icon: '💾',
              color: '#f59e0b',
              baseRisk: 5,
            },
            { name: 'UI Elements', icon: '🎨', color: '#10b981', baseRisk: 4 },
            {
              name: 'API Integration',
              icon: '🔌',
              color: '#3b82f6',
              baseRisk: 5,
            },
          ];

          baseCategories.forEach((cat) => {
            const avgRisk = Math.min(
              10,
              cat.baseRisk + Math.floor(Math.random() * 2)
            );
            matrixComponents.push({
              name: cat.name,
              icon: cat.icon,
              color: cat.color,
              avgRisk: avgRisk,
              impact: Math.min(10, Math.floor(avgRisk + Math.random() * 2)),
              fileCount: Math.max(
                1,
                Math.floor(reports.length / 2) + Math.floor(Math.random() * 3)
              ),
              changeFrequency: Math.max(
                1,
                Math.floor(reports.length / 3) + Math.floor(Math.random() * 2)
              ),
              count: Math.max(1, Math.floor(reports.length / 3)),
            });
          });
        }

        matrixData = {
          impactMatrix: matrixComponents.slice(0, 8), // Top 8 categories
          totalCategories: matrixComponents.length,
          highestImpact: matrixComponents[0],
          summary: {
            totalFiles: Array.from(new Set(reports.map((r) => r.component)))
              .length,
            avgImpact:
              matrixComponents.reduce((acc, c) => acc + c.impact, 0) /
              matrixComponents.length,
            criticalCount: matrixComponents.filter((c) => c.impact >= 8).length,
            totalChanges: reports.length,
          },
        };
      } else {
        // Fallback when no reports exist
        const sampleCategories = [
          {
            name: 'Getting Started',
            icon: '🚀',
            color: '#3b82f6',
            avgRisk: 0,
            impact: 0,
            fileCount: 0,
            changeFrequency: 0,
            count: 0,
          },
        ];

        matrixData = {
          impactMatrix: sampleCategories,
          totalCategories: 0,
          highestImpact: null,
          summary: {
            totalFiles: 0,
            avgImpact: 0,
            criticalCount: 0,
            totalChanges: 0,
          },
        };
      }
    }

    // Helper function to categorize components with enhanced logic
    function categorizeComponent(component, riskScore, type) {
      const comp = component.toLowerCase();

      if (
        comp.includes('auth') ||
        comp.includes('login') ||
        comp.includes('user') ||
        comp.includes('session')
      ) {
        return { name: 'Authentication', icon: '🔐', color: '#ef4444' };
      } else if (
        comp.includes('api') ||
        comp.includes('service') ||
        comp.includes('request') ||
        comp.includes('endpoint')
      ) {
        return { name: 'API Services', icon: '🔌', color: '#3b82f6' };
      } else if (
        comp.includes('ui') ||
        comp.includes('component') ||
        comp.includes('render') ||
        comp.includes('view')
      ) {
        return { name: 'UI Components', icon: '🎨', color: '#10b981' };
      } else if (
        comp.includes('data') ||
        comp.includes('model') ||
        comp.includes('schema') ||
        comp.includes('database')
      ) {
        return { name: 'Data Layer', icon: '💾', color: '#f59e0b' };
      } else if (
        comp.includes('test') ||
        comp.includes('spec') ||
        type === 'test'
      ) {
        return { name: 'Testing', icon: '🧪', color: '#8b5cf6' };
      } else if (
        comp.includes('config') ||
        comp.includes('env') ||
        comp.includes('setting')
      ) {
        return { name: 'Configuration', icon: '⚙️', color: '#6b7280' };
      } else if (
        comp.includes('util') ||
        comp.includes('helper') ||
        comp.includes('common') ||
        comp.includes('shared')
      ) {
        return { name: 'Utilities', icon: '🛠️', color: '#14b8a6' };
      } else if (
        comp.includes('error') ||
        comp.includes('exception') ||
        type === 'breakage'
      ) {
        return { name: 'Error Handling', icon: '🚨', color: '#dc2626' };
      } else if (
        comp.includes('performance') ||
        comp.includes('optimization')
      ) {
        return { name: 'Performance', icon: '⚡', color: '#f97316' };
      } else if (type === 'behavior') {
        return { name: 'Behavior Logic', icon: '🧠', color: '#7c3aed' };
      } else {
        // Assign based on risk score and type
        if (riskScore >= 8) {
          return { name: 'Core Logic', icon: '🧠', color: '#dc2626' };
        } else if (riskScore >= 6) {
          return { name: 'Business Logic', icon: '📊', color: '#ea580c' };
        } else {
          return { name: 'Support Files', icon: '📁', color: '#64748b' };
        }
      }
    }

    if (
      !matrixData ||
      !matrixData.impactMatrix ||
      matrixData.impactMatrix.length === 0
    ) {
      return (
        <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/20 to-whatsapp-gray/20 backdrop-blur-sm border border-whatsapp-secondaryGreen/30 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Grid3X3 className="h-5 w-5 text-whatsapp-primaryGreen" />
              Code Impact Matrix
            </h3>
            <InfoTooltip
              title="Code Impact Matrix"
              content="Shows which parts of your codebase are most frequently affected by changes, helping identify critical areas and improvement opportunities."
            />
          </div>
          <div className="text-center py-8">
            <Grid3X3 className="h-16 w-16 text-gray-400 mx-auto mb-4 opacity-50" />
            <p className="text-gray-400">Building impact analysis...</p>
            <p className="text-xs text-gray-500 mt-2">
              Analyze more components to see impact patterns
            </p>
          </div>
        </div>
      );
    }

    const maxImpact = Math.max(
      ...matrixData.impactMatrix.map((item) => item.impact)
    );

    return (
      <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/80 backdrop-blur-sm border border-whatsapp-secondaryGreen/50 rounded-lg p-6 shadow-md">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Grid3X3 className="h-5 w-5 text-whatsapp-primaryGreen" />
            Code Impact Matrix
          </h3>
          <InfoTooltip
            title="Code Impact Matrix"
            content="Identifies code areas most frequently affected by changes. Higher impact scores indicate critical areas requiring careful attention during development."
          />
        </div>

        {matrixData.summary.totalChanges === 0 ? (
          <div className="text-center py-6 bg-gradient-to-br from-slate-800/40 to-slate-700/40 rounded-lg border border-slate-600/30">
            <Grid3X3 className="h-12 w-12 text-gray-400 mx-auto mb-3 opacity-50" />
            <p className="text-gray-400 mb-2">No impact data available</p>
            <p className="text-xs text-gray-500">
              Run some PR analyses to see code impact patterns
            </p>
          </div>
        ) : (
          <>
            {/* Matrix Grid */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              {matrixData.impactMatrix.map((category, index) => (
                <div
                  key={category.name}
                  className="bg-gradient-to-br from-slate-800/40 to-slate-700/40 border border-slate-600/30 rounded-lg p-3 hover:from-slate-700/50 hover:to-slate-600/50 transition-all duration-200 cursor-pointer group"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{category.icon}</span>
                      <div>
                        <h4 className="text-sm font-medium text-white group-hover:text-whatsapp-primaryGreen transition-colors">
                          {category.name}
                        </h4>
                        <p className="text-xs text-gray-400">
                          {category.fileCount} files affected
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-white">
                        {category.impact}/10
                      </div>
                      <div className="text-xs text-gray-400">impact</div>
                    </div>
                  </div>

                  {/* Impact bar */}
                  <div className="w-full bg-slate-700/40 rounded-full h-2.5 mb-2">
                    <div
                      className="h-2.5 rounded-full transition-all duration-500 shadow-sm"
                      style={{
                        width: `${
                          maxImpact > 0
                            ? (category.impact / maxImpact) * 100
                            : 0
                        }%`,
                        backgroundColor: category.color,
                        boxShadow: `0 0 8px ${category.color}40`,
                      }}
                    />
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-400">
                      Risk: {category.avgRisk?.toFixed(1)}/10
                    </span>
                    <span className="text-gray-400">
                      {category.changeFrequency} changes
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Summary Stats */}
        {matrixData.summary && matrixData.summary.totalChanges > 0 && (
          <div className="grid grid-cols-4 gap-3 text-center text-xs border-t border-whatsapp-secondaryGreen/30 pt-4">
            <div className="bg-gradient-to-br from-slate-800/40 to-slate-700/40 rounded-lg p-2 border border-slate-600/30">
              <div className="text-gray-400">Total Files</div>
              <div className="text-white font-medium">
                {matrixData.summary.totalFiles}
              </div>
              <div className="text-gray-300">analyzed</div>
            </div>
            <div className="bg-gradient-to-br from-slate-800/40 to-slate-700/40 rounded-lg p-2 border border-slate-600/30">
              <div className="text-gray-400">Avg Impact</div>
              <div className="text-white font-medium">
                {matrixData.summary.avgImpact?.toFixed(1)}
              </div>
              <div className="text-gray-300">score</div>
            </div>
            <div className="bg-gradient-to-br from-slate-800/40 to-slate-700/40 rounded-lg p-2 border border-slate-600/30">
              <div className="text-gray-400">Critical Areas</div>
              <div className="text-red-400 font-medium">
                {matrixData.summary.criticalCount}
              </div>
              <div className="text-gray-300">high-risk</div>
            </div>
            <div className="bg-gradient-to-br from-slate-800/40 to-slate-700/40 rounded-lg p-2 border border-slate-600/30">
              <div className="text-gray-400">Total Changes</div>
              <div className="text-blue-400 font-medium">
                {matrixData.summary.totalChanges}
              </div>
              <div className="text-gray-300">analyzed</div>
            </div>
          </div>
        )}

        {/* Highest Impact Highlight */}
        {matrixData.highestImpact && matrixData.highestImpact.impact > 0 && (
          <div className="mt-4 bg-gradient-to-r from-red-500/20 to-orange-500/20 border border-red-500/30 rounded-lg p-3">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-lg">{matrixData.highestImpact.icon}</span>
              <span className="text-white">
                <strong>{matrixData.highestImpact.name}</strong> requires the
                most attention
              </span>
              <span className="bg-red-500/20 text-red-300 px-2 py-1 rounded-full text-xs">
                {matrixData.highestImpact.impact}/10 impact
              </span>
            </div>
          </div>
        )}
      </div>
    );
  };

  const PerformanceInsights = ({ data }) => {
    // Generate meaningful insights from existing data
    let insightsData = data;

    if (!data || !data.insights) {
      // Generate performance insights from existing data
      if (dashboardData) {
        const insights = [];

        // Risk Pattern Analysis
        if (
          dashboardData.impactAnalysisReports &&
          dashboardData.impactAnalysisReports.length > 0
        ) {
          const reports = dashboardData.impactAnalysisReports;
          const highRiskCount = reports.filter((r) => r.riskScore >= 7).length;
          const totalReports = reports.length;
          const highRiskPercentage = (highRiskCount / totalReports) * 100;

          if (highRiskPercentage > 30) {
            insights.push({
              type: 'warning',
              category: 'Risk Management',
              title: 'High Risk Pattern Detected',
              description: `${highRiskPercentage.toFixed(
                0
              )}% of changes are high-risk. Consider implementing additional code reviews and testing.`,
              impact: 'High',
              actionable: true,
              icon: '⚠️',
            });
          } else if (highRiskPercentage < 10) {
            insights.push({
              type: 'success',
              category: 'Risk Management',
              title: 'Excellent Risk Control',
              description: `Only ${highRiskPercentage.toFixed(
                0
              )}% of changes are high-risk. Your development practices are working well.`,
              impact: 'Low',
              actionable: false,
              icon: '✅',
            });
          }

          // Component Stability Analysis
          const componentCounts = {};
          reports.forEach((report) => {
            const comp = report.component || 'unknown';
            componentCounts[comp] = (componentCounts[comp] || 0) + 1;
          });

          const mostChangedComponent = Object.entries(componentCounts).sort(
            ([, a], [, b]) => b - a
          )[0];

          if (mostChangedComponent && mostChangedComponent[1] > 3) {
            insights.push({
              type: 'info',
              category: 'Component Stability',
              title: 'Frequent Component Changes',
              description: `${mostChangedComponent[0]} has been modified ${mostChangedComponent[1]} times. Consider refactoring for better stability.`,
              impact: 'Medium',
              actionable: true,
              icon: '🔄',
            });
          }

          // Test Coverage Insights
          const testCoverageReports = reports.filter(
            (r) => r.testCases && r.testCases.trim() !== ''
          );
          const coveragePercentage =
            (testCoverageReports.length / totalReports) * 100;

          if (coveragePercentage < 60) {
            insights.push({
              type: 'warning',
              category: 'Test Coverage',
              title: 'Low Test Coverage',
              description: `Only ${coveragePercentage.toFixed(
                0
              )}% of changes have associated test cases. Improve testing to reduce production issues.`,
              impact: 'High',
              actionable: true,
              icon: '🧪',
            });
          }

          // Breakage Pattern Analysis
          const breakageReports = reports.filter(
            (r) => r.potentialBreakages && r.potentialBreakages.trim() !== ''
          );
          const breakagePercentage =
            (breakageReports.length / totalReports) * 100;

          if (breakagePercentage > 50) {
            insights.push({
              type: 'critical',
              category: 'Code Quality',
              title: 'High Breakage Potential',
              description: `${breakagePercentage.toFixed(
                0
              )}% of changes have potential breakage risks. Review code dependencies and coupling.`,
              impact: 'Critical',
              actionable: true,
              icon: '🚨',
            });
          }
        }

        // Timeline Analysis
        if (
          dashboardData.timelineData &&
          dashboardData.timelineData.length > 0
        ) {
          const recentData = dashboardData.timelineData.slice(-5);
          const averageRisk =
            recentData.reduce((acc, item) => acc + item.riskScore, 0) /
            recentData.length;

          if (averageRisk > 7) {
            insights.push({
              type: 'warning',
              category: 'Development Velocity',
              title: 'Recent High-Risk Trend',
              description: `Average risk score in recent changes is ${averageRisk.toFixed(
                1
              )}. Consider slowing down to maintain quality.`,
              impact: 'Medium',
              actionable: true,
              icon: '📈',
            });
          }
        }

        // Performance Insights
        if (dashboardData.metrics) {
          const flowCount = dashboardData.metrics.totalFlows || 0;
          const riskScore = dashboardData.metrics.averageRiskScore || 0;

          if (flowCount > 15 && riskScore > 6) {
            insights.push({
              type: 'info',
              category: 'Architecture',
              title: 'Complex System Architecture',
              description: `High flow count (${flowCount}) with elevated risk suggests complex interdependencies. Consider architectural simplification.`,
              impact: 'Medium',
              actionable: true,
              icon: '🏗️',
            });
          }
        }

        // Default insight if no data-driven insights
        if (insights.length === 0) {
          insights.push({
            type: 'info',
            category: 'Getting Started',
            title: 'Building Performance Profile',
            description:
              'Continue analyzing PRs to unlock personalized insights and recommendations for your codebase.',
            impact: 'Low',
            actionable: false,
            icon: '📊',
          });
        }

        insightsData = {
          insights: insights.slice(0, 6), // Limit to 6 insights
          totalInsights: insights.length,
          criticalCount: insights.filter((i) => i.type === 'critical').length,
          actionableCount: insights.filter((i) => i.actionable).length,
        };
      }
    }

    if (
      !insightsData ||
      !insightsData.insights ||
      insightsData.insights.length === 0
    ) {
      return (
        <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/80 backdrop-blur-sm border border-whatsapp-secondaryGreen/50 rounded-lg p-6 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Zap className="h-5 w-5 text-whatsapp-primaryGreen" />
              Performance Insights
            </h3>
            <InfoTooltip
              title="Performance Insights"
              content="Data-driven insights about your codebase patterns, risks, and improvement opportunities based on actual analysis results."
            />
          </div>
          <div className="text-center py-8">
            <Zap className="h-16 w-16 text-gray-400 mx-auto mb-4 opacity-50" />
            <p className="text-gray-400">Generating insights...</p>
            <p className="text-xs text-gray-500 mt-2">
              Analyze more PRs to unlock personalized insights
            </p>
          </div>
        </div>
      );
    }

    const getTypeColor = (type) => {
      switch (type) {
        case 'critical':
          return 'from-red-500/20 to-red-600/20 border-red-500/40';
        case 'warning':
          return 'from-yellow-500/20 to-orange-500/20 border-yellow-500/40';
        case 'success':
          return 'from-green-500/20 to-emerald-500/20 border-green-500/40';
        case 'info':
          return 'from-blue-500/20 to-cyan-500/20 border-blue-500/40';
        default:
          return 'from-gray-500/20 to-slate-500/20 border-gray-500/40';
      }
    };

    const getImpactColor = (impact) => {
      switch (impact) {
        case 'Critical':
          return 'text-red-400 bg-red-500/20';
        case 'High':
          return 'text-orange-400 bg-orange-500/20';
        case 'Medium':
          return 'text-yellow-400 bg-yellow-500/20';
        case 'Low':
          return 'text-green-400 bg-green-500/20';
        default:
          return 'text-gray-400 bg-gray-500/20';
      }
    };

    return (
      <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/80 backdrop-blur-sm border border-whatsapp-secondaryGreen/50 rounded-lg p-6 shadow-md">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Zap className="h-5 w-5 text-whatsapp-primaryGreen" />
            Performance Insights
            {!data && (
              <span className="text-xs text-gray-400 ml-2">(data-driven)</span>
            )}
          </h3>
          <InfoTooltip
            title="Performance Insights"
            content="Actionable insights derived from your actual codebase patterns, helping identify improvement opportunities and best practices."
          />
        </div>

        {/* Insights Grid */}
        <div className="space-y-4 mb-6">
          {insightsData.insights.map((insight, index) => (
            <div
              key={index}
              className={`bg-gradient-to-r ${getTypeColor(
                insight.type
              )} backdrop-blur-sm border rounded-lg p-4 hover:scale-[1.02] transition-all duration-200`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-xl">{insight.icon}</span>
                  <div>
                    <h4 className="text-white font-medium">{insight.title}</h4>
                    <span className="text-xs text-gray-400">
                      {insight.category}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${getImpactColor(
                      insight.impact
                    )}`}
                  >
                    {insight.impact}
                  </span>
                  {insight.actionable && (
                    <span className="px-2 py-1 rounded-full text-xs font-medium text-blue-300 bg-blue-500/20">
                      Actionable
                    </span>
                  )}
                </div>
              </div>
              <p className="text-gray-300 text-sm leading-relaxed">
                {insight.description}
              </p>
            </div>
          ))}
        </div>

        {/* Summary Stats */}
        {insightsData.totalInsights > 0 && (
          <div className="grid grid-cols-3 gap-4 text-center text-xs border-t border-whatsapp-secondaryGreen/50 pt-4">
            <div className="bg-whatsapp-gray/30 rounded-lg p-2">
              <div className="text-gray-400">Total Insights</div>
              <div className="text-white font-medium">
                {insightsData.totalInsights}
              </div>
              <div className="text-gray-300">generated</div>
            </div>
            <div className="bg-whatsapp-gray/30 rounded-lg p-2">
              <div className="text-gray-400">Actionable</div>
              <div className="text-blue-400 font-medium">
                {insightsData.actionableCount}
              </div>
              <div className="text-gray-300">items</div>
            </div>
            <div className="bg-whatsapp-gray/30 rounded-lg p-2">
              <div className="text-gray-400">Critical</div>
              <div className="text-red-400 font-medium">
                {insightsData.criticalCount}
              </div>
              <div className="text-gray-300">issues</div>
            </div>
          </div>
        )}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        {/* Loading skeletons */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="bg-whatsapp-secondaryGreen/20 rounded-xl p-4 animate-pulse"
            >
              <div className="h-16 bg-whatsapp-secondaryGreen/30 rounded"></div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-whatsapp-secondaryGreen/20 rounded-xl p-6 animate-pulse">
            <div className="h-48 bg-whatsapp-secondaryGreen/30 rounded"></div>
          </div>
          <div className="bg-whatsapp-secondaryGreen/20 rounded-xl p-6 animate-pulse">
            <div className="h-48 bg-whatsapp-secondaryGreen/30 rounded"></div>
          </div>
        </div>
        <div className="text-center text-gray-400 text-sm">
          Loading impact analysis data...
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="p-6 text-center">
        <div className="flex flex-col items-center justify-center py-12">
          <Activity className="h-16 w-16 text-whatsapp-primaryGreen mb-4 opacity-50" />
          <h3 className="text-xl font-semibold text-white mb-2">
            No Impact Data Available
          </h3>
          <p className="text-gray-400 mb-4">
            Start analyzing PRs to see impact insights
          </p>
          <button
            onClick={loadAllData}
            className="flex items-center gap-2 px-4 py-2 bg-whatsapp-primaryGreen text-white rounded-lg hover:bg-whatsapp-primaryGreen/80 transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh Data
          </button>
          <div className="mt-4 text-xs text-gray-500">
            Debug: Reports in store: {impactReports?.length || 0}
          </div>
        </div>
      </div>
    );
  }

  const getTrendLabel = (trend) => {
    if (trend === 0) return 'No change from previous period';
    const direction = trend > 0 ? 'increase' : 'decrease';
    const magnitude = Math.abs(trend);
    if (magnitude < 5) return `Slight ${direction} in risk`;
    if (magnitude < 15) return `Moderate ${direction} in risk`;
    return `Significant ${direction} in risk`;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Activity className="h-6 w-6 text-whatsapp-primaryGreen" />
            Impact Analysis Dashboard
          </h2>
          <p className="text-gray-400 mt-1">
            Last updated:{' '}
            {dashboardData.summary.lastAnalysis
              ? new Date(dashboardData.summary.lastAnalysis).toLocaleString()
              : 'Never'}
          </p>
          <div className="text-xs text-gray-500 mt-1">
            Data: {dashboardData.summary.totalReports} reports | Store:{' '}
            {impactReports?.length || 0} reports | Enhanced:{' '}
            {realtimeData ? '✓' : '✗'} realtime, {trendsData ? '✓' : '✗'}{' '}
            trends, {flowData ? '✓' : '✗'} flows
          </div>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={selectedTimeframe}
            onChange={(e) => setSelectedTimeframe(e.target.value)}
            className="bg-whatsapp-gray border border-whatsapp-secondaryGreen/30 rounded-lg px-3 py-2 text-white text-sm hover:border-whatsapp-secondaryGreen/50 focus:outline-none focus:ring-2 focus:ring-whatsapp-primaryGreen/50 transition-all"
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml;charset=US-ASCII,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 5'><path fill='%23ffffff' d='M2 0L0 2h4zm0 5L0 3h4z'/></svg>\")",
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 8px center',
              backgroundSize: '12px',
              paddingRight: '32px',
              appearance: 'none',
            }}
          >
            <option value="7d" className="bg-whatsapp-gray text-white">
              Last 7 days
            </option>
            <option value="30d" className="bg-whatsapp-gray text-white">
              Last 30 days
            </option>
            <option value="90d" className="bg-whatsapp-gray text-white">
              Last 90 days
            </option>
          </select>
          {/* <button
            onClick={loadAllData}
            className="p-2 bg-whatsapp-secondaryGreen/30 border border-whatsapp-secondaryGreen/50 rounded-lg hover:bg-whatsapp-secondaryGreen/50 transition-colors"
            title="Refresh dashboard data"
          >
            <RefreshCw className="h-4 w-4 text-white" />
          </button> */}
          {/* <button
            onClick={() => {
              console.log('=== DEBUG INFO ===');
              console.log('Repository ID:', repositoryId);
              console.log('Dashboard Data:', dashboardData);
              console.log('Impact Reports (store):', impactReports);
              console.log('Realtime Data:', realtimeData);
              console.log('Trends Data:', trendsData);
              console.log('Flow Data:', flowData);
              console.log('Is Loading:', isLoading);
              console.log('Selected Timeframe:', selectedTimeframe);
            }}
            className="p-2 bg-blue-500/30 border border-blue-500/50 rounded-lg hover:bg-blue-500/50 transition-colors text-xs"
            title="Debug info to console"
          >
            Debug
          </button> */}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          icon={GitPullRequestArrow}
          title="Total Reports"
          value={dashboardData.summary.totalReports}
          subtitle="analysis completed"
          trend={dashboardData.summary.riskTrend}
          trendLabel={getTrendLabel(dashboardData.summary.riskTrend)}
          infoContent="Total number of PR impact analyses completed in the selected timeframe. Trend shows change compared to previous period."
        />
        <MetricCard
          icon={AlertTriangle}
          title="High Risk PRs"
          value={dashboardData.summary.highRiskReports}
          subtitle="require attention"
          color="orange-500"
          infoContent="PRs with risk score ≥7 that may cause breakages or significant impacts. These require careful review."
        />
        <MetricCard
          icon={Zap}
          title="Critical Flows"
          value={dashboardData.summary.criticalFlows}
          subtitle="potentially impacted"
          color="red-500"
          infoContent="Total number of application flows that could be affected by recent changes. Higher numbers indicate broader impact."
        />
        <MetricCard
          icon={BarChart3}
          title="Avg Impact Score"
          value={dashboardData.summary.avgImpactScore}
          subtitle="out of 10"
          color="blue-500"
          infoContent="Average risk score across all analyzed PRs. Score considers number of impacted flows and potential breakages."
        />
      </div>

      {/* Main Dashboard Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Risk Distribution */}
        <RiskDistributionChart data={dashboardData.riskDistribution} />

        {/* Performance Insights (embedded) */}
        <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/80 backdrop-blur-sm border border-whatsapp-secondaryGreen/50 rounded-lg p-6 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Zap className="h-5 w-5 text-whatsapp-primaryGreen" />
              Quick Insights
            </h3>
            <InfoTooltip
              title="Quick Insights"
              content="Key performance insights at a glance based on your recent analysis data."
            />
          </div>
          <div className="space-y-3">
            {dashboardData.recommendations.slice(0, 3).map((rec, index) => (
              <div key={index} className="bg-whatsapp-gray/30 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm">{rec.icon}</span>
                  <span className="text-sm font-medium text-white">
                    {rec.title}
                  </span>
                </div>
                <p className="text-xs text-gray-300">{rec.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Real-time Activity */}
        <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/80 backdrop-blur-sm border border-whatsapp-secondaryGreen/50 rounded-lg p-6 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Clock className="h-5 w-5 text-whatsapp-primaryGreen" />
              Recent Activity
            </h3>
            <InfoTooltip
              title="Recent Activity"
              content="Latest PR analyses with their risk scores. Green (1-4): Low risk, Yellow (5-6): Medium risk, Red (7-10): High risk."
            />
          </div>
          <div className="space-y-3">
            {dashboardData.timelineData.slice(0, 5).map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-2 bg-whatsapp-gray/30 rounded-lg"
              >
                <div className="flex items-center gap-2">
                  <GitBranch className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-white">
                    PR #{item.prNumber}
                  </span>
                  <span className="text-xs text-gray-400">{item.date}</span>
                </div>
                <div
                  className={`text-xs px-2 py-1 rounded-full ${
                    item.riskScore >= 7
                      ? 'bg-red-500/20 text-red-300'
                      : item.riskScore >= 5
                      ? 'bg-yellow-500/20 text-yellow-300'
                      : 'bg-green-500/20 text-green-300'
                  }`}
                >
                  Risk: {item.riskScore}/10
                </div>
              </div>
            ))}
          </div>
          {realtimeData && (
            <div className="mt-4 pt-4 border-t border-whatsapp-secondaryGreen/50">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-lg font-bold text-whatsapp-primaryGreen">
                    {realtimeData.metrics.activePRs}
                  </div>
                  <div className="text-xs text-gray-400">Active PRs</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-orange-400">
                    {realtimeData.metrics.highRiskPRs}
                  </div>
                  <div className="text-xs text-gray-400">High Risk</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-red-400">
                    {realtimeData.metrics.criticalIssues}
                  </div>
                  <div className="text-xs text-gray-400">Critical Issues</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Advanced Visualizations */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ImpactHeatmap data={dashboardData.timelineData} />
        <ImpactTrendsChart data={trendsData} />
      </div>

      {/* Code Impact Matrix */}
      <CodeImpactMatrix data={null} />

      {/* Performance Insights */}
      <PerformanceInsights data={dashboardData.riskDistribution} />
    </div>
  );
};

export default ImpactAnalysisDashboard;
