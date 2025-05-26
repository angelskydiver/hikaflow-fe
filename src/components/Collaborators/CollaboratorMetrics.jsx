import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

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
};

const SEVERITY_COLORS = {
  HIGH: colors.error,
  MEDIUM: colors.warning,
  LOW: colors.success,
};

const CollaboratorMetrics = ({ data }) => {
  if (
    !data ||
    !data.comparativeAnalysis ||
    !data.profile ||
    !data.historicalData
  ) {
    return (
      <div className="p-6 bg-whatsapp-gray rounded-lg">
        <p className="text-white">No metrics data available</p>
      </div>
    );
  }

  // Prepare Impact Scores data for radar chart
  const impactScoresData = [
    {
      metric: 'Efficiency',
      value: data.comparativeAnalysis.impactScores?.efficiency || 0,
    },
    {
      metric: 'Quality',
      value: data.comparativeAnalysis.impactScores?.quality || 0,
    },
    {
      metric: 'Business',
      value: data.comparativeAnalysis.impactScores?.business || 0,
    },
    {
      metric: 'Collaboration',
      value: data.comparativeAnalysis.impactScores?.collaboration || 0,
    },
  ];

  // Prepare Performance vs Team Average data
  const performanceComparisonData = [
    {
      metric: 'Performance Gains',
      individual: data.profile.performanceGains || 0,
      team:
        data.comparativeAnalysis.organizationAverages?.performanceGains || 0,
    },
    {
      metric: 'Refactor Quality',
      individual: data.profile.refactorQuality || 0,
      team: data.comparativeAnalysis.organizationAverages?.refactorQuality || 0,
    },
    {
      metric: 'Critical Impact',
      individual: data.profile.criticalModuleImpact || 0,
      team:
        data.comparativeAnalysis.organizationAverages?.criticalModuleImpact ||
        0,
    },
    {
      metric: 'First Time Right',
      individual: data.profile.firstTimeRight || 0,
      team: data.comparativeAnalysis.organizationAverages?.firstTimeRight || 0,
    },
    {
      metric: 'Documentation',
      individual: data.profile.internalDocumentation || 0,
      team:
        data.comparativeAnalysis.organizationAverages?.internalDocumentation ||
        0,
    },
  ];

  // Safely get monthly data
  const monthlyData = data.historicalData.trends?.monthly?.['2025-05'] || {};
  const monthlyMetricsData = [
    {
      name: 'Performance',
      Score: monthlyData.performanceScore || 0,
      'Total PRs': monthlyData.prs || 0,
      'Test Cases': monthlyData.totalTestCases || 0,
    },
    {
      name: 'Quality',
      Score: monthlyData.qualityScore || 0,
      'Impacted Flows': monthlyData.totalImpactedFlows || 0,
      Breakages: monthlyData.totalBreakages || 0,
    },
    {
      name: 'Impact',
      Score: monthlyData.impactScore || 0,
      'Changed Behavior': monthlyData.totalChangedBehavior || 0,
    },
  ];

  // Safely prepare Impact Severity data
  const impactedModules =
    data.historicalData.repoContributions?.[0]?.impactedModules || [];
  const severityDistribution = impactedModules.reduce((acc, module) => {
    if (module.impactSeverity) {
      acc[module.impactSeverity] = (acc[module.impactSeverity] || 0) + 1;
    }
    return acc;
  }, {});

  const severityData = Object.entries(severityDistribution).map(
    ([severity, count]) => ({
      name: severity,
      value: count,
    })
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Impact Scores Radar Chart */}
      <div className="bg-whatsapp-gray rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Impact Scores</h3>
        <ResponsiveContainer width="100%" height={300}>
          <RadarChart data={impactScoresData}>
            <PolarGrid stroke={colors.neutral} />
            <PolarAngleAxis dataKey="metric" stroke={colors.neutral} />
            <PolarRadiusAxis stroke={colors.neutral} />
            <Radar
              name="Score"
              dataKey="value"
              stroke={colors.primary}
              fill={colors.primary}
              fillOpacity={0.6}
            />
            <Tooltip />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Performance Comparison Bar Chart */}
      <div className="bg-whatsapp-gray rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4">
          Performance vs Team Average
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={performanceComparisonData}>
            <CartesianGrid strokeDasharray="3 3" stroke={colors.neutral} />
            <XAxis
              dataKey="metric"
              stroke={colors.neutral}
              angle={-45}
              textAnchor="end"
              height={100}
            />
            <YAxis stroke={colors.neutral} />
            <Tooltip />
            <Legend />
            <Bar dataKey="individual" name="Individual" fill={colors.primary} />
            <Bar dataKey="team" name="Team Average" fill={colors.accent2} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Monthly Metrics Bar Chart */}
      <div className="bg-whatsapp-gray rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4">
          Monthly Metrics Breakdown
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={monthlyMetricsData}>
            <CartesianGrid strokeDasharray="3 3" stroke={colors.neutral} />
            <XAxis dataKey="name" stroke={colors.neutral} />
            <YAxis stroke={colors.neutral} />
            <Tooltip />
            <Legend />
            <Bar dataKey="Score" fill={colors.primary} />
            <Bar dataKey="Total PRs" fill={colors.accent1} />
            <Bar dataKey="Test Cases" fill={colors.accent2} />
            <Bar dataKey="Impacted Flows" fill={colors.warning} />
            <Bar dataKey="Breakages" fill={colors.error} />
            <Bar dataKey="Changed Behavior" fill={colors.success} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Impact Severity Distribution Pie Chart */}
      {severityData.length > 0 && (
        <div className="bg-whatsapp-gray rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">
            Impact Severity Distribution
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={severityData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                {severityData.map((entry, index) => (
                  <Cell key={index} fill={SEVERITY_COLORS[entry.name]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default CollaboratorMetrics;
