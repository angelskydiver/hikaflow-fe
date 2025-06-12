import {
  AlertTriangle,
  CheckCircle,
  Clock,
  Code,
  Lightbulb,
  Shield,
  Target,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import React, { useState } from 'react';

const SmartRecommendations = ({ impactData, className = '' }) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [expandedRecommendation, setExpandedRecommendation] = useState(null);

  const generateRecommendations = () => {
    if (!impactData) return [];

    const recommendations = [];
    const { summary, riskDistribution, timelineData } = impactData;

    // High Risk Pattern Detection
    if (summary.highRiskReports > summary.totalReports * 0.3) {
      recommendations.push({
        id: 'high-risk-pattern',
        category: 'risk',
        priority: 'high',
        title: 'High Risk Pattern Detected',
        description: `${Math.round(
          (summary.highRiskReports / summary.totalReports) * 100
        )}% of recent PRs show high impact risk`,
        impact: 'Critical business flows may be affected',
        actions: [
          'Implement mandatory code review checkpoints',
          'Add comprehensive integration tests',
          'Consider feature flags for gradual rollouts',
          'Establish rollback procedures',
        ],
        icon: AlertTriangle,
        color: 'red',
        effort: 'high',
        timeline: '1-2 weeks',
      });
    }

    // Testing Coverage Recommendations
    if (riskDistribution.critical > 0) {
      recommendations.push({
        id: 'testing-coverage',
        category: 'testing',
        priority: 'high',
        title: 'Enhance Testing Coverage',
        description: `${riskDistribution.critical} critical-risk PRs detected`,
        impact: 'Reduce production incidents by 60%',
        actions: [
          'Add unit tests for critical components',
          'Implement end-to-end testing scenarios',
          'Set up automated regression testing',
          'Create component integration tests',
        ],
        icon: Shield,
        color: 'orange',
        effort: 'medium',
        timeline: '2-3 weeks',
      });
    }

    // Performance Optimization
    if (summary.avgImpactScore > 6) {
      recommendations.push({
        id: 'performance-optimization',
        category: 'performance',
        priority: 'medium',
        title: 'Optimize Code Review Process',
        description: 'Average impact score suggests complex changes',
        impact: 'Faster deployment cycles with fewer rollbacks',
        actions: [
          'Break down large PRs into smaller chunks',
          'Implement pre-commit hooks',
          'Add static code analysis tools',
          'Create component dependency mapping',
        ],
        icon: TrendingUp,
        color: 'blue',
        effort: 'low',
        timeline: '1 week',
      });
    }

    // Team Collaboration
    recommendations.push({
      id: 'team-collaboration',
      category: 'collaboration',
      priority: 'medium',
      title: 'Improve Team Knowledge Sharing',
      description: 'Enhance cross-team awareness of critical changes',
      impact: 'Better code quality and faster issue resolution',
      actions: [
        'Schedule regular impact review meetings',
        'Create shared documentation for critical flows',
        'Implement pair programming for high-risk changes',
        'Set up automated notifications for critical impacts',
      ],
      icon: Users,
      color: 'green',
      effort: 'low',
      timeline: '2-3 days',
    });

    // Monitoring & Alerting
    recommendations.push({
      id: 'monitoring-alerting',
      category: 'monitoring',
      priority: 'high',
      title: 'Enhanced Monitoring & Alerting',
      description: 'Proactive detection of impact-related issues',
      impact: 'Early detection prevents critical failures',
      actions: [
        'Set up real-time impact monitoring',
        'Create alerting rules for high-risk deployments',
        'Implement automated rollback triggers',
        'Add business metrics tracking',
      ],
      icon: Zap,
      color: 'purple',
      effort: 'medium',
      timeline: '1-2 weeks',
    });

    // Automation Opportunities
    recommendations.push({
      id: 'automation',
      category: 'automation',
      priority: 'low',
      title: 'Automation Opportunities',
      description: 'Reduce manual overhead in impact analysis',
      impact: 'Save 4-6 hours per week of manual work',
      actions: [
        'Automate impact score calculations',
        'Set up continuous impact monitoring',
        'Create auto-generated impact reports',
        'Implement smart test selection based on impact',
      ],
      icon: Target,
      color: 'indigo',
      effort: 'high',
      timeline: '3-4 weeks',
    });

    return recommendations;
  };

  const recommendations = generateRecommendations();
  const categories = [
    'all',
    'risk',
    'testing',
    'performance',
    'collaboration',
    'monitoring',
    'automation',
  ];

  const filteredRecommendations =
    selectedCategory === 'all'
      ? recommendations
      : recommendations.filter((rec) => rec.category === selectedCategory);

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'bg-red-500/20 text-red-300 border-red-500/30';
      case 'medium':
        return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      case 'low':
        return 'bg-green-500/20 text-green-300 border-green-500/30';
      default:
        return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    }
  };

  const getEffortColor = (effort) => {
    switch (effort) {
      case 'high':
        return 'text-red-300';
      case 'medium':
        return 'text-yellow-300';
      case 'low':
        return 'text-green-300';
      default:
        return 'text-gray-300';
    }
  };

  return (
    <div
      className={`bg-gradient-to-br from-whatsapp-secondaryGreen/20 to-whatsapp-gray/20 backdrop-blur-sm border border-whatsapp-secondaryGreen/30 rounded-xl p-6 ${className}`}
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-white flex items-center gap-2">
          <Lightbulb className="h-6 w-6 text-whatsapp-primaryGreen" />
          AI-Powered Recommendations
        </h3>
        <div className="text-sm text-gray-400">
          {filteredRecommendations.length} recommendations
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
              selectedCategory === category
                ? 'bg-whatsapp-primaryGreen text-white'
                : 'bg-whatsapp-secondaryGreen/30 text-gray-400 hover:text-white hover:bg-whatsapp-secondaryGreen/50'
            }`}
          >
            {category.charAt(0).toUpperCase() + category.slice(1)}
          </button>
        ))}
      </div>

      {/* Recommendations List */}
      <div className="space-y-4">
        {filteredRecommendations.map((recommendation) => {
          const Icon = recommendation.icon;
          const isExpanded = expandedRecommendation === recommendation.id;

          return (
            <div
              key={recommendation.id}
              className="bg-whatsapp-secondaryGreen/20 border border-whatsapp-secondaryGreen/30 rounded-lg overflow-hidden transition-all duration-300 hover:shadow-lg"
            >
              <div
                className="p-4 cursor-pointer"
                onClick={() =>
                  setExpandedRecommendation(
                    isExpanded ? null : recommendation.id
                  )
                }
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <div
                      className={`p-2 rounded-lg bg-${recommendation.color}-500/20`}
                    >
                      <Icon
                        className={`h-5 w-5 text-${recommendation.color}-400`}
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="text-white font-medium">
                          {recommendation.title}
                        </h4>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-1 rounded-full text-xs border ${getPriorityColor(
                              recommendation.priority
                            )}`}
                          >
                            {recommendation.priority}
                          </span>
                        </div>
                      </div>
                      <p className="text-gray-300 text-sm mb-2">
                        {recommendation.description}
                      </p>
                      <p className="text-gray-400 text-xs">
                        {recommendation.impact}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Expanded Content */}
              {isExpanded && (
                <div className="px-4 pb-4 border-t border-whatsapp-secondaryGreen/30">
                  <div className="pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <h5 className="text-sm font-medium text-white mb-2 flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-whatsapp-primaryGreen" />
                          Action Items
                        </h5>
                        <ul className="space-y-1">
                          {recommendation.actions.map((action, index) => (
                            <li
                              key={index}
                              className="text-sm text-gray-300 flex items-start gap-2"
                            >
                              <span className="w-1.5 h-1.5 bg-whatsapp-primaryGreen rounded-full mt-2 flex-shrink-0"></span>
                              {action}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 bg-whatsapp-secondaryGreen/30 rounded-lg">
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-gray-400" />
                            <span className="text-sm text-gray-300">
                              Timeline
                            </span>
                          </div>
                          <span className="text-sm text-white font-medium">
                            {recommendation.timeline}
                          </span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-whatsapp-secondaryGreen/30 rounded-lg">
                          <div className="flex items-center gap-2">
                            <Code className="h-4 w-4 text-gray-400" />
                            <span className="text-sm text-gray-300">
                              Effort
                            </span>
                          </div>
                          <span
                            className={`text-sm font-medium ${getEffortColor(
                              recommendation.effort
                            )}`}
                          >
                            {recommendation.effort}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2">
                      <button className="px-3 py-1.5 bg-whatsapp-primaryGreen/20 text-whatsapp-primaryGreen rounded-lg text-sm hover:bg-whatsapp-primaryGreen/30 transition-colors">
                        Create Task
                      </button>
                      <button className="px-3 py-1.5 bg-whatsapp-secondaryGreen/50 text-white rounded-lg text-sm hover:bg-whatsapp-secondaryGreen transition-colors">
                        Learn More
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filteredRecommendations.length === 0 && (
        <div className="text-center py-8">
          <Target className="h-12 w-12 text-gray-400 mx-auto mb-3 opacity-50" />
          <p className="text-gray-400">No recommendations for this category</p>
        </div>
      )}
    </div>
  );
};

export default SmartRecommendations;
