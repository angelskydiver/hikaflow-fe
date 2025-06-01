import { ArrowDown, ArrowUp, Info } from 'lucide-react';
import React, { useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const EXCEPTIONAL_THRESHOLD = 40; // Threshold for exceptional performance

const METRIC_DESCRIPTIONS = {
  performanceGains: {
    title: 'Performance Gains',
    description:
      '• Database query optimizations\n• Algorithmic improvements\n• Caching implementations\n• Resource utilization enhancements',
  },
  speedToDeploy: {
    title: 'Speed to Deploy',
    description:
      '• Time to merge estimation based on change complexity\n• Review cycle prediction from code quality\n• Change focus and value density\n• Commit cleanliness and organization',
  },
  errorRateReduction: {
    title: 'Error Rate Reduction',
    description:
      '• Lines removed vs added ratio\n• Component reusability\n• Duplication elimination\n• Technical debt impact',
  },
  refactorQuality: {
    title: 'Refactor Quality',
    description:
      '• Modularization improvements\n• Architectural clarity\n• Utility abstraction\n• Dead code elimination',
  },
  cleanDiffRatio: {
    title: 'Clean Code Ratio',
    description:
      '• Test additions/updates\n• Testing pattern quality\n• Coverage of edge cases\n• Integration test presence',
  },
  internalDocumentation: {
    title: 'Documentation',
    description:
      '• PR description completeness\n• Code comment quality\n• API documentation\n• Context provision',
  },
};

const getScoreCategory = (score) => {
  if (score >= 85) return 'exceptional';
  if (score >= 70) return 'good';
  if (score >= 50) return 'average';
  return 'needsImprovement';
};

const MetricTooltip = ({ metric, score }) => {
  const metricInfo = METRIC_DESCRIPTIONS[metric];

  return (
    <div className="w-80 p-4 bg-[#111B21] rounded-lg border border-[#2A3942] text-sm">
      <h4 className="text-[#E9EDEF] font-medium mb-2">{metricInfo.title}</h4>
      <div className="text-[#8696A0] whitespace-pre-line">
        Evaluation Criteria:
        <br />
        {metricInfo.description}
      </div>
    </div>
  );
};

const TabButton = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
      active
        ? 'bg-[#00A884] text-white'
        : 'text-[#8696A0] hover:text-[#E9EDEF] hover:bg-[#2A3942]'
    }`}
  >
    {children}
  </button>
);

const ExceptionalBadge = () => (
  <div className="relative flex items-center">
    <div className="absolute inset-0 bg-gradient-to-r from-[#00A884]/20 via-[#00A884]/10 to-transparent blur-sm"></div>
    <div className="relative px-3 py-1 flex items-center gap-1.5 rounded-full border border-[#00A884]/30 bg-gradient-to-r from-[#00A884]/10 to-transparent">
      <div className="w-2 h-2 rounded-full bg-[#00A884] animate-pulse"></div>
      <span className="text-xs font-medium bg-gradient-to-r from-[#00A884] to-[#00CF9D] bg-clip-text text-transparent">
        Exceptional
      </span>
    </div>
  </div>
);

const MetricCard = ({ title, value = 0, orgAvg = 0, metric, color }) => {
  const safeValue = Number(value) || 0;
  const safeOrgAvg = Number(orgAvg) || 0;

  const diff =
    safeOrgAvg === 0
      ? 0
      : (((safeValue - safeOrgAvg) / safeOrgAvg) * 100).toFixed(1);
  const isPositive = parseFloat(diff) > 0;
  const isExceptional =
    safeValue > EXCEPTIONAL_THRESHOLD && safeValue > safeOrgAvg * 1.2;

  return (
    <div className="bg-[#2A3942] rounded-lg p-4 border border-[#3B4A54] relative group">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-[#E9EDEF] font-medium">{title}</span>
          <div className="relative">
            <Info className="w-4 h-4 text-[#8696A0] cursor-help" />
            <div className="absolute left-1/2 bottom-full mb-2 -translate-x-1/2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
              <MetricTooltip metric={metric} score={safeValue} />
            </div>
          </div>
        </div>
        {isExceptional && <ExceptionalBadge />}
      </div>
      <div className="flex items-end justify-between mt-3">
        <div>
          <span className="text-2xl font-bold" style={{ color }}>
            {safeValue.toFixed(1)}%
          </span>
          <span className="text-[#8696A0] text-xs ml-2">
            vs {safeOrgAvg.toFixed(1)}%
          </span>
        </div>
        <div
          className={`flex items-center gap-1 text-sm ${
            isPositive ? 'text-green-400' : 'text-red-400'
          }`}
        >
          {isPositive ? (
            <ArrowUp className="w-4 h-4" />
          ) : (
            <ArrowDown className="w-4 h-4" />
          )}
          {Math.abs(diff)}%
        </div>
      </div>
    </div>
  );
};

const TrendChart = ({
  timeData = {
    dates: [],
    collaborator: { performance: [], quality: [], impact: [] },
  },
  period,
}) => {
  const formatData = (dates, metrics) => {
    const safeMetrics = {
      collaborator: {
        performance: metrics?.collaborator?.performance || [],
        quality: metrics?.collaborator?.quality || [],
        impact: metrics?.collaborator?.impact || [],
      },
      orgAverage: {
        performance: metrics?.orgAverage?.performance || [],
        quality: metrics?.orgAverage?.quality || [],
        impact: metrics?.orgAverage?.impact || [],
      },
    };

    return (dates || []).map((date, index) => ({
      date,
      Performance: (
        (safeMetrics.collaborator.performance[index] || 0) * 100
      ).toFixed(1),
      Quality: ((safeMetrics.collaborator.quality[index] || 0) * 100).toFixed(
        1
      ),
      Impact: ((safeMetrics.collaborator.impact[index] || 0) * 100).toFixed(1),
      'Org Performance': (
        (safeMetrics.orgAverage.performance[index] || 0) * 100
      ).toFixed(1),
      'Org Quality': (safeMetrics.orgAverage.quality[index] || 0) * 100,
      'Org Impact': (safeMetrics.orgAverage.impact[index] || 0) * 100,
    }));
  };

  const data = formatData(timeData.dates, timeData);

  const formatDate = (date) => {
    switch (period) {
      case 'daily':
        return new Date(date).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        });
      case 'weekly':
        return new Date(date).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        });
      case 'monthly':
        return new Date(date).toLocaleDateString('en-US', {
          month: 'short',
          year: '2-digit',
        });
      default:
        return date;
    }
  };

  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="colorPerformance" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#00A884" stopOpacity={0.8} />
            <stop offset="95%" stopColor="#00A884" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="colorQuality" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#34B7F1" stopOpacity={0.8} />
            <stop offset="95%" stopColor="#34B7F1" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="colorImpact" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#FFA726" stopOpacity={0.8} />
            <stop offset="95%" stopColor="#FFA726" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#2A3942" />
        <XAxis
          dataKey="date"
          stroke="#8696A0"
          tickFormatter={formatDate}
          tick={{ fill: '#8696A0', fontSize: 12 }}
        />
        <YAxis
          stroke="#8696A0"
          domain={[0, 100]}
          tick={{ fill: '#8696A0', fontSize: 12 }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#111B21',
            border: '1px solid #2A3942',
            borderRadius: '8px',
          }}
          labelStyle={{ color: '#E9EDEF' }}
          itemStyle={{ color: '#8696A0' }}
        />
        <Legend
          verticalAlign="top"
          height={36}
          wrapperStyle={{
            paddingBottom: '20px',
            color: '#8696A0',
          }}
        />
        <Area
          type="monotone"
          dataKey="Performance"
          stroke="#00A884"
          fill="url(#colorPerformance)"
          strokeWidth={2}
        />
        <Area
          type="monotone"
          dataKey="Quality"
          stroke="#34B7F1"
          fill="url(#colorQuality)"
          strokeWidth={2}
        />
        <Area
          type="monotone"
          dataKey="Impact"
          stroke="#FFA726"
          fill="url(#colorImpact)"
          strokeWidth={2}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

const AdvancedMetrics = ({ data = {} }) => {
  const [timeframe, setTimeframe] = useState('daily');

  const profile = data?.profile || {};
  const comparativeAnalysis = data?.comparativeAnalysis || {};
  const organizationAverages = comparativeAnalysis?.organizationAverages || {};
  const timeBasedMetrics = data?.historicalData?.timeBasedMetrics || {
    daily: {
      dates: [],
      collaborator: { performance: [], quality: [], impact: [] },
    },
    weekly: {
      dates: [],
      collaborator: { performance: [], quality: [], impact: [] },
    },
    monthly: {
      dates: [],
      collaborator: { performance: [], quality: [], impact: [] },
    },
  };
  const impactScores = comparativeAnalysis?.impactScores || {};

  return (
    <div className="space-y-8">
      {/* Overall Impact Scores */}
      <div className="bg-[#111B21] rounded-xl p-6 border border-[#2A3942]">
        <div className="flex items-center justify-between gap-2 mb-6">
          <div className="flex items-center gap-2">
            <h3 className="text-[#E9EDEF] text-xl font-semibold">
              Trend Analysis
            </h3>
            <div className="relative group">
              <Info className="w-5 h-5 text-[#8696A0] cursor-help" />
              <div className="absolute left-1/2 bottom-full mb-2 -translate-x-1/2 w-72 p-3 bg-[#111B21] rounded-lg border border-[#2A3942] text-sm text-[#8696A0] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                Performance, quality, and impact trends over time compared to
                organization averages.
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <TabButton
              active={timeframe === 'daily'}
              onClick={() => setTimeframe('daily')}
            >
              Daily
            </TabButton>
            <TabButton
              active={timeframe === 'weekly'}
              onClick={() => setTimeframe('weekly')}
            >
              Weekly
            </TabButton>
            <TabButton
              active={timeframe === 'monthly'}
              onClick={() => setTimeframe('monthly')}
            >
              Monthly
            </TabButton>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="col-span-1 md:col-span-3">
            <TrendChart
              timeData={{
                ...timeBasedMetrics[timeframe],
                dates: timeBasedMetrics[timeframe].dates.map((_, index) => {
                  return timeBasedMetrics[timeframe].dates[
                    timeBasedMetrics[timeframe].dates.length - 1 - index
                  ];
                }),
              }}
              period={timeframe}
            />
          </div>
          <div className="space-y-4">
            <div className="bg-[#2A3942] rounded-lg p-4">
              <div className="text-[#8696A0] text-sm">Total PRs</div>
              <div className="text-2xl font-bold text-[#00A884] mt-1">
                {profile.totalPrCount || 0}
              </div>
            </div>
            <div className="bg-[#2A3942] rounded-lg p-4">
              <div className="text-[#8696A0] text-sm">Impact Score</div>
              <div className="text-2xl font-bold text-[#00A884] mt-1">
                {(impactScores.business || 0).toFixed(1)}%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="bg-[#111B21] rounded-xl p-6 border border-[#2A3942]">
        <div className="flex items-center gap-2 mb-6">
          <h3 className="text-[#E9EDEF] text-xl font-semibold">
            Performance Metrics
          </h3>
          <div className="relative group">
            <Info className="w-5 h-5 text-[#8696A0] cursor-help" />
            <div className="absolute left-1/2 bottom-full mb-2 -translate-x-1/2 w-72 p-3 bg-[#111B21] rounded-lg border border-[#2A3942] text-sm text-[#8696A0] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
              Key metrics showing code performance and efficiency improvements.
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <MetricCard
            title="Performance Gains"
            value={profile.performanceGains}
            orgAvg={organizationAverages.performanceGains}
            metric="performanceGains"
            color="#00A884"
          />
          <MetricCard
            title="Speed to Deploy"
            value={profile.speedToDeploy}
            orgAvg={organizationAverages.speedToDeploy}
            metric="speedToDeploy"
            color="#00A884"
          />
          <MetricCard
            title="Error Reduction"
            value={profile.errorRateReduction}
            orgAvg={organizationAverages.errorRateReduction}
            metric="errorRateReduction"
            color="#00A884"
          />
        </div>
      </div>

      {/* Code Quality */}
      <div className="bg-[#111B21] rounded-xl p-6 border border-[#2A3942]">
        <div className="flex items-center gap-2 mb-6">
          <h3 className="text-[#E9EDEF] text-xl font-semibold">Code Quality</h3>
          <div className="relative group">
            <Info className="w-5 h-5 text-[#8696A0] cursor-help" />
            <div className="absolute left-1/2 bottom-full mb-2 -translate-x-1/2 w-72 p-3 bg-[#111B21] rounded-lg border border-[#2A3942] text-sm text-[#8696A0] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
              Metrics focusing on code quality and maintainability.
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <MetricCard
            title="Refactor Quality"
            value={profile.refactorQuality}
            orgAvg={organizationAverages.refactorQuality}
            metric="refactorQuality"
            color="#34B7F1"
          />
          <MetricCard
            title="Clean Code Ratio"
            value={profile.cleanDiffRatio}
            orgAvg={organizationAverages.cleanDiffRatio}
            metric="cleanDiffRatio"
            color="#34B7F1"
          />
          <MetricCard
            title="Documentation"
            value={profile.internalDocumentation}
            orgAvg={organizationAverages.internalDocumentation}
            metric="internalDocumentation"
            color="#34B7F1"
          />
        </div>
      </div>
    </div>
  );
};

export default AdvancedMetrics;
