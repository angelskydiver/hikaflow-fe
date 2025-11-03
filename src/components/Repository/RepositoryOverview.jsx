import { motion } from 'framer-motion';
import {
  Activity,
  AlertCircle,
  Award,
  BarChart3,
  Bug,
  Code,
  FileCode,
  GitPullRequest,
  Info,
  Lock,
  MessageSquare,
  Shield,
  Target,
  TrendingUp,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useRepositoryStore } from '../../store/repository';
import { RepositoryScan } from '../Dashboard/RepositoryScan';
import ProjectReportsSection from '../Reports/ProjectReportsSection';

// Elegant loading skeleton for Repository Overview
const RepositoryLoadingSkeleton = () => (
  <div className="container mx-auto p-6 text-white animate-pulse">
    {/* Repository Overview Section */}
    <div className="mb-8">
      <div className="h-8 bg-whatsapp-secondaryGreen/70 rounded-md w-48 mb-6 flex items-center pl-4">
        <div className="h-4 w-4 rounded-full bg-whatsapp-primaryGreen/40 mr-2"></div>
        <div className="h-4 bg-whatsapp-primaryGreen/30 rounded flex-1"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/70 rounded-lg p-5 shadow-md border border-whatsapp-gray/20"
          >
            <div className="flex items-center mb-3">
              <div className="h-10 w-10 rounded-full bg-whatsapp-primaryGreen/20 flex items-center justify-center mr-3">
                <div className="h-5 w-5 rounded-full bg-whatsapp-primaryGreen/40"></div>
              </div>
              <div className="h-6 bg-whatsapp-gray/40 rounded w-16"></div>
            </div>
            <div className="h-4 bg-whatsapp-gray/30 rounded w-24"></div>
          </div>
        ))}
      </div>
    </div>

    {/* Advanced Analysis Section */}
    <div className="mb-8">
      <div className="h-8 bg-whatsapp-secondaryGreen/70 rounded-md w-48 mb-6 flex items-center pl-4">
        <div className="h-4 w-4 rounded-full bg-whatsapp-primaryGreen/40 mr-2"></div>
        <div className="h-4 bg-whatsapp-primaryGreen/30 rounded flex-1"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/70 rounded-lg p-5 shadow-md border border-whatsapp-gray/20"
          >
            <div className="flex items-start justify-start gap-x-2 mb-3">
              <div className="h-6 bg-whatsapp-gray/40 rounded w-32"></div>
              <div className="h-4 w-4 rounded-full bg-whatsapp-primaryGreen/40"></div>
            </div>
            <div className="h-20 bg-whatsapp-gray/30 rounded w-full mb-4"></div>
            <div className="h-4 bg-whatsapp-gray/30 rounded w-24"></div>
          </div>
        ))}
      </div>
    </div>

    {/* Issues Lists */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {[1, 2].map((i) => (
        <div
          key={i}
          className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/70 rounded-lg p-6 shadow-md border border-whatsapp-gray/30"
        >
          <div className="h-7 bg-whatsapp-secondaryGreen/70 rounded-md w-64 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4].map((j) => (
              <div
                key={j}
                className="flex justify-between items-center p-3 bg-whatsapp-gray/30 rounded-lg"
              >
                <div className="h-4 bg-whatsapp-gray/40 rounded w-48"></div>
                <div className="h-6 w-6 rounded-full bg-whatsapp-gray/40"></div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);

// Enhanced InfoCard Component with better theming and fixed tooltip
const EnhancedInfoCard = ({
  title,
  value,
  icon: Icon,
  color = 'emerald',
  description,
}) => {
  // Define enhanced color classes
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
      className={`relative overflow-visible rounded-xl p-6 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl ${theme.glow} bg-gradient-to-br ${theme.gradient} backdrop-blur-sm border ${theme.border}`}
    >
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-20 h-20 opacity-10">
        <Icon className="w-full h-full" />
      </div>

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div
            className={`flex items-center justify-center w-12 h-12 rounded-lg ${theme.iconBg}`}
          >
            <Icon className={`h-6 w-6 ${theme.icon}`} />
          </div>
        </div>

        <div className="flex items-start gap-x-2">
          <div className={`text-3xl font-bold mb-2 ${theme.value}`}>
            {value}
          </div>
          {description && (
            <div className="relative">
              <InfoTooltip content={description}>
                <Info className="h-4 w-4 text-gray-400 hover:text-white" />
              </InfoTooltip>
            </div>
          )}
        </div>

        <p className="text-gray-300 text-sm font-medium">{title}</p>
      </div>
    </motion.div>
  );
};

// Enhanced IssuesList Component
const EnhancedIssuesList = ({ title, issues, type }) => {
  const getIconColor = () => {
    return type === 'code' ? 'text-amber-400' : 'text-red-400';
  };

  const getIconBg = () => {
    return type === 'code' ? 'bg-amber-500/20' : 'bg-red-500/20';
  };

  const getIcon = () => {
    return type === 'code' ? (
      <Bug className="h-5 w-5" />
    ) : (
      <Shield className="h-5 w-5" />
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-lg p-6 shadow-md border border-whatsapp-gray/30 h-full"
    >
      <div className="flex items-center gap-2 mb-4">
        <div className={`${getIconBg()} p-1.5 rounded-lg`}>
          <div className={getIconColor()}>{getIcon()}</div>
        </div>
        <h3 className="text-lg font-bold text-white">{title}</h3>
      </div>

      {issues.length > 0 ? (
        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
          {issues.map((issue, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex justify-between items-center p-3 bg-whatsapp-gray/30 rounded-lg hover:bg-whatsapp-gray/40 transition-colors"
            >
              <span className="text-sm text-gray-300">{issue.title}</span>
              <span
                className={`text-xs px-2 py-1 rounded-full ${
                  type === 'code'
                    ? 'bg-amber-500/20 text-amber-400'
                    : 'bg-red-500/20 text-red-400'
                }`}
              >
                {issue.count}
              </span>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-10 text-gray-400">
          <p>No issues found</p>
        </div>
      )}
    </motion.div>
  );
};

// Tooltip Component for Info Icons with proper z-index layering
const InfoTooltip = ({ content, children }) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipRef, setTooltipRef] = useState(null);

  return (
    <div className="relative inline-block">
      <div
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className="cursor-help"
        ref={setTooltipRef}
      >
        {children}
      </div>
      {showTooltip && (
        <div className="absolute z-[9999] top-full left-1/2 transform -translate-x-1/2 mt-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-2xl border border-gray-700 w-64 pointer-events-none">
          <div className="text-center">{content}</div>
          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-b-gray-900"></div>
        </div>
      )}
    </div>
  );
};

// Repository Health Calculation - Using REAL Backend Severity Data
const calculateRepositoryHealth = (repositoryStats) => {
  if (!repositoryStats)
    return { score: 85, grade: 'Excellent', description: 'No data available' };

  // REAL SEVERITY DATA from backend API
  const highPriorityIssues = repositoryStats.highPriorityIssues || {
    total: 0,
    security: 0,
    code: 0,
  };
  const severityBreakdown = repositoryStats.severityBreakdown || {
    LOW: 0,
    MEDIUM: 0,
    HIGH: 0,
    CRITICAL: 0,
  };
  const hardcodedSecrets = repositoryStats.hardcodedSecret || 0;
  const duplicateCode = repositoryStats.duplicateCode || 0;
  const deadCode = repositoryStats.deadCode || 0;
  const totalPRs = repositoryStats.pullRequests || 0;
  const totalComments = repositoryStats.comments || 0;

  // Focus on HIGH and CRITICAL severity issues ONLY (real data from backend)
  const criticalIssues = severityBreakdown.CRITICAL || 0;
  const highIssues = severityBreakdown.HIGH || 0;
  const totalHighPriorityIssues = criticalIssues + highIssues;

  // Repository activity indicators
  const activityScore = Math.min(10, (totalPRs + totalComments * 0.5) / 10);
  const documentationRatio = totalPRs > 0 ? totalComments / totalPRs : 0;
  const docBonus = documentationRatio > 3 ? 5 : documentationRatio > 1 ? 2 : 0;

  // Start with good base score
  let score = 85;

  // Deduct for high-priority issues with diminishing returns to avoid floor hits
  score -= Math.min(25, criticalIssues * 0.8); // Critical severity issues (0.8 points each, max 25)
  score -= Math.min(15, highIssues * 0.5); // High severity issues (0.5 points each, max 15)
  score -= Math.min(20, hardcodedSecrets * 0.6); // Hardcoded secrets (0.6 points each, max 20)
  score -= Math.min(10, (duplicateCode + deadCode) * 0.1); // Major code issues (0.1 points each, max 10)

  // Progressive penalty for excessive high-priority issues
  if (totalHighPriorityIssues > 30) {
    score -= Math.min(10, (totalHighPriorityIssues - 30) * 0.1);
  }
  if (totalHighPriorityIssues > 80) {
    score -= Math.min(8, (totalHighPriorityIssues - 80) * 0.08);
  }
  if (totalHighPriorityIssues > 150) {
    score -= Math.min(5, (totalHighPriorityIssues - 150) * 0.05);
  }

  // Add positive indicators
  score += activityScore;
  score += docBonus;

  // Realistic bounds with better distribution
  score = Math.max(15, Math.min(95, Math.round(score)));

  const getGrade = (score) => {
    if (score >= 80) return 'Excellent';
    if (score >= 65) return 'Good';
    if (score >= 50) return 'Fair';
    if (score >= 35) return 'Needs Attention';
    if (score >= 20) return 'Poor';
    return 'Critical';
  };

  const getDescription = (score) => {
    if (score >= 80)
      return 'Repository maintains excellent standards with minimal high-priority issues';
    if (score >= 65)
      return 'Repository is well-maintained with few high-priority concerns';
    if (score >= 50)
      return 'Repository has some high-priority issues that need attention';
    if (score >= 35)
      return 'Repository has significant high-priority issues requiring immediate action';
    if (score >= 20)
      return 'Repository has severe high-priority issues that pose serious risks';
    return 'Repository has critical high-priority issues that require urgent intervention';
  };

  return {
    score,
    grade: getGrade(score),
    description: getDescription(score),
    breakdown: {
      criticalIssues,
      highIssues,
      totalHighPriorityIssues,
      mediumLowIssues: severityBreakdown.MEDIUM + severityBreakdown.LOW,
      activityScore: Math.round(activityScore),
      docBonus: Math.round(docBonus),
    },
  };
};

// Repository Health Score Component with consistent height
const RepositoryHealthScore = ({ repositoryStats }) => {
  const healthData = calculateRepositoryHealth(repositoryStats);

  const getHealthColor = (score) => {
    if (score >= 85) return '#10b981';
    if (score >= 70) return '#3b82f6';
    if (score >= 55) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-lg p-6 shadow-md border border-whatsapp-gray/30 h-full flex flex-col"
    >
      <div className="flex items-start justify-start gap-x-2 mb-6">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Activity className="h-5 w-5 text-whatsapp-primaryGreen" />
          Repository Health Score
        </h3>
        <div className="relative">
          <InfoTooltip content="Overall repository health score based on critical security issues, high-severity code problems, and team activity. Higher scores indicate better maintained codebases.">
            <Info className="h-4 w-4 text-gray-400 hover:text-white" />
          </InfoTooltip>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center text-center">
        {/* Circular Progress */}
        <div className="relative mb-6">
          <div className="w-32 h-32">
            <svg className="w-32 h-32 transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                className="text-gray-700"
              />
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke={getHealthColor(healthData.score)}
                strokeWidth="8"
                fill="none"
                strokeDasharray={`${2 * Math.PI * 56}`}
                strokeDashoffset={`${
                  2 * Math.PI * 56 * (1 - healthData.score / 100)
                }`}
                className="transition-all duration-1000 ease-out"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-3xl font-bold text-white">
                  {healthData.score}
                </div>
                <div className="text-sm text-gray-400">/ 100</div>
              </div>
            </div>
          </div>
        </div>

        {/* Status Info - Vertical */}
        <div className="w-full">
          <div className="text-2xl font-bold text-white mb-2">
            {healthData.grade}
          </div>
          <div className="text-sm text-gray-400 leading-relaxed mb-4">
            {healthData.description}
          </div>

          {/* Health Indicators */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-400">High Priority Issues</span>
              <span className="text-red-400 font-medium">
                {healthData.breakdown.totalHighPriorityIssues}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-400">Medium/Low Issues</span>
              <span className="text-gray-500 font-medium">
                {healthData.breakdown.mediumLowIssues}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-400">Activity Score</span>
              <span className="text-green-400 font-medium">
                +{healthData.breakdown.activityScore}
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// Enhanced Security Risk Assessment with consistent styling
const SecurityRiskAssessment = ({ repositoryStats }) => {
  const calculateSecurityRisks = () => {
    if (!repositoryStats) return [];

    // Use REAL severity breakdown from backend API
    const securitySeverityBreakdown =
      repositoryStats.securitySeverityBreakdown || {
        LOW: 0,
        MEDIUM: 0,
        HIGH: 0,
        CRITICAL: 0,
      };
    const hardcodedSecrets = repositoryStats.hardcodedSecret || 0;

    // Add hardcoded secrets to critical count (they're always critical)
    const critical =
      (securitySeverityBreakdown.CRITICAL || 0) + hardcodedSecrets;
    const high = securitySeverityBreakdown.HIGH || 0;
    const medium = securitySeverityBreakdown.MEDIUM || 0;
    const low = securitySeverityBreakdown.LOW || 0;

    if (critical === 0 && high === 0 && medium === 0 && low === 0) return [];

    return [
      { name: 'Critical', value: critical, color: '#dc2626', priority: 1 },
      { name: 'High', value: high, color: '#ea580c', priority: 2 },
      { name: 'Medium', value: medium, color: '#d97706', priority: 3 },
      { name: 'Low', value: low, color: '#65a30d', priority: 4 },
    ].filter((item) => item.value > 0);
  };

  const risks = calculateSecurityRisks();
  const totalRisks = risks.reduce((sum, risk) => sum + risk.value, 0);
  const criticalRisks = risks
    .filter((r) => r.priority <= 2)
    .reduce((sum, risk) => sum + risk.value, 0);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-lg p-6 shadow-md border border-whatsapp-gray/30 h-full flex flex-col"
    >
      <div className="flex items-start justify-start gap-x-2 mb-6">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Shield className="h-5 w-5 text-red-400" />
          Security Risk Assessment
        </h3>
        <InfoTooltip content="Breakdown of security vulnerabilities by severity level. Critical and high-severity issues require immediate attention, while medium and low issues can be addressed over time.">
          <Info className="h-4 w-4 text-gray-400 hover:text-white" />
        </InfoTooltip>
      </div>

      <div className="flex-1">
        {risks.length > 0 ? (
          <>
            {/* Risk Summary */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="text-center p-4 bg-red-500/10 rounded-lg border border-red-500/20">
                <div className="text-2xl font-bold text-red-400">
                  {criticalRisks}
                </div>
                <div className="text-xs text-gray-400">
                  Critical & High Risk
                </div>
              </div>
              <div className="text-center p-4 bg-gray-500/10 rounded-lg border border-gray-500/20">
                <div className="text-2xl font-bold text-gray-300">
                  {totalRisks}
                </div>
                <div className="text-xs text-gray-400">Total Issues</div>
              </div>
            </div>

            {/* Risk Bars with improved styling */}
            <div className="space-y-3">
              {risks.map((risk, index) => (
                <div key={index} className="p-3 bg-whatsapp-gray/30 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: risk.color }}
                      ></div>
                      <span className="text-sm font-medium text-gray-300">
                        {risk.name} Severity
                      </span>
                    </div>
                    <span className="text-sm font-bold text-white bg-whatsapp-gray/50 px-2 py-1 rounded">
                      {risk.value}
                    </span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-3">
                    <div
                      className="h-3 rounded-full transition-all duration-700 shadow-sm"
                      style={{
                        backgroundColor: risk.color,
                        width: `${Math.max(
                          8,
                          (risk.value / Math.max(totalRisks, 1)) * 100
                        )}%`,
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-8 bg-green-500/10 rounded-lg border border-green-500/20 flex-1 flex flex-col justify-center">
            <Shield className="h-12 w-12 mx-auto mb-4 text-green-400" />
            <p className="font-medium text-green-400">
              Excellent Security Posture
            </p>
            <p className="text-sm text-gray-400">
              No security vulnerabilities detected
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

// Enhanced Code Quality Metrics with consistent styling
const CodeQualityMetrics = ({ repositoryStats }) => {
  const healthData = calculateRepositoryHealth(repositoryStats);

  const calculateQualityMetrics = () => {
    if (!repositoryStats) return [];

    // Use REAL severity breakdown from backend API
    const codeSeverityBreakdown = repositoryStats.codeSeverityBreakdown || {
      LOW: 0,
      MEDIUM: 0,
      HIGH: 0,
      CRITICAL: 0,
    };
    const securitySeverityBreakdown =
      repositoryStats.securitySeverityBreakdown || {
        LOW: 0,
        MEDIUM: 0,
        HIGH: 0,
        CRITICAL: 0,
      };
    const duplicateCode = repositoryStats.duplicateCode || 0;
    const deadCode = repositoryStats.deadCode || 0;
    const hardcodedSecrets = repositoryStats.hardcodedSecret || 0;
    const totalPRs = repositoryStats.pullRequests || 0;

    // Focus ONLY on HIGH and CRITICAL severity issues for scoring
    const highPriorityCodeIssues =
      (codeSeverityBreakdown.HIGH || 0) + (codeSeverityBreakdown.CRITICAL || 0);
    const highPrioritySecurityIssues =
      (securitySeverityBreakdown.HIGH || 0) +
      (securitySeverityBreakdown.CRITICAL || 0);

    // Calculate metrics based on HIGH-PRIORITY issues only
    const maintainability = Math.max(
      60,
      Math.min(95, 90 - deadCode * 2 - highPriorityCodeIssues * 3)
    );
    const reliability = Math.max(
      55,
      Math.min(95, 88 - duplicateCode * 1.5 - highPriorityCodeIssues * 2)
    );
    const security = Math.max(
      50,
      Math.min(95, 92 - hardcodedSecrets * 8 - highPrioritySecurityIssues * 4)
    );
    const codeCleanness = Math.max(
      60,
      Math.min(
        90,
        85 -
          (duplicateCode + deadCode) * 1.5 -
          highPriorityCodeIssues * 2 +
          totalPRs * 0.1
      )
    );

    return [
      {
        name: 'Maintainability',
        value: Math.round(maintainability),
        target: 80,
      },
      { name: 'Reliability', value: Math.round(reliability), target: 85 },
      { name: 'Security', value: Math.round(security), target: 90 },
      { name: 'Code Cleanness', value: Math.round(codeCleanness), target: 75 },
    ];
  };

  const metrics = calculateQualityMetrics();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-lg p-6 shadow-md border border-whatsapp-gray/30 h-full flex flex-col"
    >
      <div className="flex items-start justify-start gap-x-2 mb-6">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Target className="h-5 w-5 text-blue-400" />
          Code Quality Metrics
        </h3>
        <InfoTooltip content="Code quality metrics measuring maintainability, reliability, security, and cleanliness. Each metric shows current performance against industry standards and best practices.">
          <Info className="h-4 w-4 text-gray-400 hover:text-white" />
        </InfoTooltip>
      </div>

      <div className="flex-1">
        {/* Overall Score */}
        <div className="text-center mb-6 p-4 bg-blue-500/10 rounded-lg border border-blue-500/20">
          <div className="text-3xl font-bold text-white">
            {healthData.score}/100
          </div>
          <div className="text-sm text-gray-400">Overall Quality Score</div>
          <div className="text-xs text-blue-400 mt-1">{healthData.grade}</div>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          {metrics.map((metric, index) => {
            const getColorScheme = (value) => {
              if (value >= 80)
                return {
                  bg: 'bg-green-500/10',
                  border: 'border-green-500/20',
                  text: 'text-green-400',
                  barColor: '#10b981',
                };
              if (value >= 60)
                return {
                  bg: 'bg-blue-500/10',
                  border: 'border-blue-500/20',
                  text: 'text-blue-400',
                  barColor: '#3b82f6',
                };
              if (value >= 40)
                return {
                  bg: 'bg-amber-500/10',
                  border: 'border-amber-500/20',
                  text: 'text-amber-400',
                  barColor: '#f59e0b',
                };
              return {
                bg: 'bg-red-500/10',
                border: 'border-red-500/20',
                text: 'text-red-400',
                barColor: '#ef4444',
              };
            };

            const colorScheme = getColorScheme(metric.value);

            return (
              <div
                key={index}
                className={`p-3 ${colorScheme.bg} rounded-lg border ${colorScheme.border}`}
              >
                <div className="text-center mb-2">
                  <div className={`text-xl font-bold ${colorScheme.text}`}>
                    {metric.value}%
                  </div>
                  <div className="text-xs text-gray-400">{metric.name}</div>
                </div>
                <div className="relative">
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div
                      className="h-2 rounded-full transition-all duration-700"
                      style={{
                        backgroundColor: colorScheme.barColor,
                        width: `${metric.value}%`,
                      }}
                    ></div>
                  </div>
                  {/* Target line */}
                  <div
                    className="absolute top-0 w-0.5 h-2 bg-white/40"
                    style={{ left: `${metric.target}%` }}
                    title={`Target: ${metric.target}%`}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="text-xs text-gray-400 text-center">
          White lines indicate industry targets
        </div>
      </div>
    </motion.div>
  );
};

// Executive Summary Cards with unified health score
const ExecutiveSummaryCards = ({ repositoryStats }) => {
  const healthData = calculateRepositoryHealth(repositoryStats);

  const calculateExecutiveSummary = () => {
    if (!repositoryStats) return [];

    // Use REAL severity breakdown from backend API
    const severityBreakdown = repositoryStats.severityBreakdown || {
      LOW: 0,
      MEDIUM: 0,
      HIGH: 0,
      CRITICAL: 0,
    };
    const securitySeverityBreakdown =
      repositoryStats.securitySeverityBreakdown || {
        LOW: 0,
        MEDIUM: 0,
        HIGH: 0,
        CRITICAL: 0,
      };
    const hardcodedSecrets = repositoryStats.hardcodedSecret || 0;

    // Focus ONLY on HIGH and CRITICAL severity issues
    const criticalIssues = severityBreakdown.CRITICAL || 0;
    const highIssues = severityBreakdown.HIGH || 0;
    const totalHighPriorityIssues = criticalIssues + highIssues;

    const securityCriticalIssues =
      (securitySeverityBreakdown.CRITICAL || 0) + hardcodedSecrets;
    const securityHighIssues = securitySeverityBreakdown.HIGH || 0;

    // Security assessment based on HIGH and CRITICAL severity issues only
    const securityLevel =
      securityCriticalIssues === 0 && securityHighIssues === 0
        ? 'Excellent'
        : securityCriticalIssues === 0 && securityHighIssues < 3
        ? 'Good'
        : securityCriticalIssues < 2 && securityHighIssues < 5
        ? 'Fair'
        : 'Critical';

    const securityDesc =
      securityCriticalIssues > 0
        ? `${securityCriticalIssues} critical security issues`
        : securityHighIssues > 0
        ? `${securityHighIssues} high-priority security issues`
        : 'No high-priority security issues';

    // Technical debt based on HIGH and CRITICAL severity issues only
    const debtLevel =
      totalHighPriorityIssues === 0
        ? 'Excellent'
        : totalHighPriorityIssues < 5
        ? 'Low'
        : totalHighPriorityIssues < 15
        ? 'Moderate'
        : 'High';
    const debtDesc =
      totalHighPriorityIssues === 0
        ? 'No high-priority issues'
        : `${totalHighPriorityIssues} high-priority issues`;

    // Team velocity
    const velocityLevel =
      repositoryStats.pullRequests > 20
        ? 'High'
        : repositoryStats.pullRequests > 10
        ? 'Moderate'
        : 'Low';
    const velocityDesc = `${repositoryStats.pullRequests} PRs assisted`;

    return [
      {
        title: 'Code Quality Score',
        value: `${healthData.score}/100`,
        description: healthData.grade,
        icon: Award,
        color:
          healthData.score > 80
            ? 'emerald'
            : healthData.score > 60
            ? 'blue'
            : 'amber',
        info: 'Overall code quality score combining security, maintainability, and technical debt metrics. Focuses on actionable high-priority issues that impact development velocity.',
      },
      {
        title: 'Security Status',
        value: securityLevel,
        description: securityDesc,
        icon: Shield,
        color:
          securityLevel === 'Excellent'
            ? 'emerald'
            : securityLevel === 'Good'
            ? 'blue'
            : securityLevel === 'Fair'
            ? 'amber'
            : 'red',
        info: 'Security vulnerability assessment highlighting critical risks like hardcoded secrets, SQL injection, and authentication bypasses that pose immediate threats.',
      },
      {
        title: 'Technical Debt',
        value: debtLevel,
        description: debtDesc,
        icon: AlertCircle,
        color:
          debtLevel === 'Excellent' || debtLevel === 'Low'
            ? 'emerald'
            : debtLevel === 'Moderate'
            ? 'amber'
            : 'red',
        info: 'Technical debt level indicating code maintainability challenges, duplicate code, dead code, and complex refactoring needs that slow development.',
      },
      {
        title: 'Team Velocity',
        value: velocityLevel,
        description: velocityDesc,
        icon: TrendingUp,
        color: 'purple',
        info: 'Development team productivity measured by pull request activity and code review engagement',
      },
    ];
  };

  const summary = calculateExecutiveSummary();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {summary.map((item, index) => (
        <EnhancedInfoCard
          key={index}
          title={item.title}
          value={item.value}
          icon={item.icon}
          color={item.color}
          description={item.info}
        />
      ))}
    </div>
  );
};

const RepositoryOverview = () => {
  let { repositoryStats, getRepositoryStatsById } = useRepositoryStore();
  let { id } = useParams();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchRepoInfo();
  }, [id]);

  async function fetchRepoInfo() {
    setIsLoading(true);
    await getRepositoryStatsById(id);
    // Add a small delay for smooth transition
    setTimeout(() => setIsLoading(false), 800);
  }

  // Define color mappings for different cards
  const getCardColor = (index) => {
    const colors = ['emerald', 'amber', 'blue', 'purple', 'red'];
    return colors[index % colors.length];
  };

  return (
    <div className="min-h-screen w-[calc(100vw-366px)] relative">
      {/* Background decorations */}
      <div className="absolute top-[-100px] right-[-100px] w-80 h-80 bg-whatsapp-primaryGreen opacity-5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-[-100px] left-[-150px] w-96 h-96 bg-whatsapp-primaryGreen opacity-5 rounded-full blur-3xl pointer-events-none"></div>

      {repositoryStats?.isScanned ? (
        isLoading ? (
          <RepositoryLoadingSkeleton />
        ) : (
          <div className="container mx-auto p-6 text-white mb-10 relative z-10">
            {repositoryStats ? (
              <>
                {/* Executive Summary Section */}
                <section className="mb-8">
                  <h2 className="text-3xl font-bold mb-6 text-whatsapp-primaryGreen flex items-center gap-3">
                    <div className="bg-whatsapp-primaryGreen/20 p-3 rounded-lg">
                      <BarChart3 className="h-8 w-8 text-whatsapp-primaryGreen" />
                    </div>
                    Executive Dashboard
                  </h2>
                  <ExecutiveSummaryCards repositoryStats={repositoryStats} />
                </section>

                {localStorage.getItem('organizationId') && (
                  <section className="mb-8">
                    <ProjectReportsSection />
                  </section>
                )}

                {/* Repository Health & Analytics */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold mb-6 text-whatsapp-primaryGreen flex items-center gap-2">
                    <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
                      <Activity className="h-6 w-6 text-whatsapp-primaryGreen" />
                    </div>
                    Repository Health & Analytics
                  </h2>
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative overflow-visible">
                    <RepositoryHealthScore repositoryStats={repositoryStats} />
                    <SecurityRiskAssessment repositoryStats={repositoryStats} />
                    <CodeQualityMetrics repositoryStats={repositoryStats} />
                  </div>
                </section>

                {/* Repository Statistics Section */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold mb-6 text-whatsapp-primaryGreen flex items-center gap-2">
                    <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
                      <GitPullRequest className="h-6 w-6 text-whatsapp-primaryGreen" />
                    </div>
                    Repository Statistics
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative overflow-visible">
                    <EnhancedInfoCard
                      title="PRs Assisted"
                      value={repositoryStats.pullRequests}
                      icon={GitPullRequest}
                      color="blue"
                      description="Number of pull requests where AI provided code review assistance, suggestions, and automated analysis to improve code quality."
                    />
                    <EnhancedInfoCard
                      title="Comments Generated"
                      value={repositoryStats.comments}
                      icon={MessageSquare}
                      color="purple"
                      description="AI-generated comments and suggestions provided during code reviews to help developers improve code quality and fix issues."
                    />
                    <EnhancedInfoCard
                      title="Code Issues"
                      value={repositoryStats.codeIssues}
                      icon={Bug}
                      color="amber"
                      description="Code quality issues including code smells, complexity problems, and violations of coding standards that impact maintainability."
                    />
                    <EnhancedInfoCard
                      title="Security Concerns"
                      value={repositoryStats.securityIssues}
                      icon={Shield}
                      color="red"
                      description="Security vulnerabilities and potential threats that could expose the application to attacks, data breaches, or unauthorized access."
                    />
                  </div>
                </section>

                <section className="mb-8">
                  <h2 className="text-2xl font-bold mb-6 text-whatsapp-primaryGreen flex items-center gap-2">
                    <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
                      <Code className="h-6 w-6 text-whatsapp-primaryGreen" />
                    </div>
                    Advanced Code Analysis
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative overflow-visible">
                    <EnhancedInfoCard
                      title="Dead Code Detected"
                      value={repositoryStats.deadCode}
                      icon={FileCode}
                      color="amber"
                      description="Unused functions, variables, and code blocks that can be safely removed to reduce codebase size and improve maintainability."
                    />
                    <EnhancedInfoCard
                      title="Duplicate Code Blocks"
                      value={repositoryStats.duplicateCode}
                      icon={Code}
                      color="purple"
                      description="Duplicated code blocks and similar patterns that should be refactored into reusable functions to improve maintainability."
                    />
                    <EnhancedInfoCard
                      title="Hardcoded Secrets"
                      value={repositoryStats.hardcodedSecret}
                      icon={Lock}
                      color="red"
                      description="Critical security risk: API keys, passwords, tokens, and other sensitive credentials found directly in source code that must be removed immediately."
                    />
                  </div>
                </section>

                {/* Issues Analysis */}
                {/* <section>
                  <h2 className="text-2xl font-bold mb-6 text-whatsapp-primaryGreen flex items-center gap-2">
                    <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
                      <Layers className="h-6 w-6 text-whatsapp-primaryGreen" />
                    </div>
                    Issues Analysis
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <EnhancedIssuesList
                      title="Most Occurring Code Issues"
                      issues={repositoryStats.topCodeSmellIssues.map(
                        (data) => ({
                          title: data.issue,
                          count: data._count.issue,
                        })
                      )}
                      type="code"
                    />
                    <EnhancedIssuesList
                      title="Most Occurring Security Issues"
                      issues={repositoryStats.topSecurityIssues.map((data) => ({
                        title: data.issue,
                        count: data._count.issue,
                      }))}
                      type="security"
                    />
                  </div>
                </section> */}
              </>
            ) : null}
          </div>
        )
      ) : (
        <RepositoryScan onceCompleted={fetchRepoInfo} />
      )}
    </div>
  );
};

export { RepositoryOverview };
