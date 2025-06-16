import { create } from 'zustand';
import {
  AskQuestion,
  FetchDocumentation,
  FetchFileStructure,
  FetchImpactAnalysisDetail,
  FetchImpactAnalysisReports,
  FetchImpactAnalytics,
  FetchSavedQuestion,
  SavedAssistedQuestion,
  ScanFile,
  ScanStatus,
} from '../service/documentation';
import { RefreshTaskProgress } from '../service/user';

export const useDocumentationStore = create((set, get) => ({
  fileStructure: null,
  documentation: {},
  selectedPath: '',
  repoScanStatus: '',
  savedQuestions: [],
  answer: null,
  impactReports: [],
  impactReportDetail: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
  },

  async fetchDocumentation(scanId, path) {
    set({ selectedPath: path });
    if (!get().documentation[`${scanId}-${path}`]) {
      let fileSummary = await FetchDocumentation({ scanId, path });
      set({ documentation: { [`${scanId}-${path}`]: fileSummary } });
    }
  },

  async fetchFileStructure(repositoryId) {
    set({ fileStructure: null });
    let projectStructure = await FetchFileStructure(repositoryId);
    set({ fileStructure: JSON.parse(JSON.stringify(projectStructure)) });
  },

  async scanFile(repositoryName) {
    await ScanFile(repositoryName);
    set({ repoScanStatus: 'PENDING' });
    // Scan the file and return the result
    return 'file scanned';
  },

  async scanStatus(repositoryName) {
    let scanStatusResponse = await ScanStatus(repositoryName);
    const previousStatus = get().repoScanStatus;

    set({
      repoScanStatus: scanStatusResponse.status,
      repositoryScanProgress:
        (scanStatusResponse.totalFilesScanned / scanStatusResponse.totalFiles) *
        100,
    });

    // If scan just completed, refresh task progress
    if (
      previousStatus !== 'COMPLETED' &&
      scanStatusResponse.status === 'COMPLETED'
    ) {
      try {
        await RefreshTaskProgress();
        console.log(
          'Task progress updated after scan completion in documentation store'
        );
      } catch (taskError) {
        console.error(
          'Failed to update task progress after scan completion:',
          taskError
        );
        // Don't fail the whole operation if task progress update fails
      }
    }
  },

  async askQuestion(repositoryId, question) {
    let response = await AskQuestion(repositoryId, question);
    set({ answer: response });
    return response;
  },

  async askQuestionStream(repositoryId, question, onProgress) {
    // Import the streaming function dynamically to avoid import issues
    const { AskQuestionStream } = await import('../service/documentation');
    let response = await AskQuestionStream(repositoryId, question, onProgress);
    set({ answer: response });
    return response;
  },

  async fetchSavedQuestion(repositoryId) {
    let savedQuestions = await FetchSavedQuestion(repositoryId);
    set({ savedQuestions: savedQuestions });
  },

  async savedAssistedQuestion(questionId, currentStatus) {
    await SavedAssistedQuestion(questionId);
  },

  async fetchImpactAnalysisReports(repositoryId, page = 1, limit = 10) {
    const response = await FetchImpactAnalysisReports(
      repositoryId,
      page,
      limit
    );
    set({
      impactReports: response.data,
      pagination: {
        page: response.pagination.page,
        limit: response.pagination.limit,
        total: response.pagination.total,
        totalPages: response.pagination.totalPages,
        hasNext: response.pagination.hasNext,
        hasPrevious: response.pagination.hasPrevious,
      },
    });
  },

  async fetchImpactAnalysisDetail(reportId) {
    const detail = await FetchImpactAnalysisDetail(reportId);
    set({ impactReportDetail: detail });
    return detail;
  },

  resetImpactAnalysisDetail() {
    set({ impactReportDetail: null });
  },

  async fetchDashboardImpactData(repositoryId, timeframe = '30d') {
    try {
      // First try the enhanced analytics API
      const analyticsResponse = await FetchImpactAnalytics(
        repositoryId,
        timeframe,
        true
      );

      if (analyticsResponse) {
        set({ dashboardData: analyticsResponse });
        return analyticsResponse;
      }
    } catch (error) {
      console.warn(
        'Enhanced analytics API failed, falling back to basic data:',
        error
      );
    }

    try {
      // Fallback: fetch all reports for the timeframe using a high limit
      const response = await FetchImpactAnalysisReports(
        repositoryId,
        1,
        1000 // High limit to get all data for dashboard
      );

      // Filter by date range client-side
      const filteredReports = this.filterReportsByTimeframe(
        response.data,
        timeframe
      );

      // Process the filtered data for dashboard
      const processedData = this.processDashboardData(
        filteredReports,
        timeframe
      );

      set({ dashboardData: processedData });
      return processedData;
    } catch (error) {
      console.error('Failed to fetch dashboard impact data:', error);
      throw error;
    }
  },

  filterReportsByTimeframe: (reports, timeframe) => {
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
  },

  processDashboardData: (reports, timeframe) => {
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
        metadata: {
          timeframe,
          generatedAt: new Date().toISOString(),
        },
      };
    }

    const calculateRiskScore = (report) => {
      const flows = report.impactedFlowsCount || 0;
      const breakages = report.potentialBreakagesCount || 0;
      return Math.min(10, Math.max(1, Math.round(flows * 1.5 + breakages * 2)));
    };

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

    // Risk distribution
    const riskDistribution = { low: 0, medium: 0, high: 0, critical: 0 };
    reports.forEach((report) => {
      const score = calculateRiskScore(report);
      if (score <= 3) riskDistribution.low++;
      else if (score <= 5) riskDistribution.medium++;
      else if (score <= 7) riskDistribution.high++;
      else riskDistribution.critical++;
    });

    // Timeline data
    const timelineData = reports
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 20)
      .map((report) => ({
        date: new Date(report.createdAt).toLocaleDateString(),
        riskScore: calculateRiskScore(report),
        prNumber: report.prNumber,
        flows: report.impactedFlowsCount || 0,
        breakages: report.potentialBreakagesCount || 0,
      }));

    // Calculate trend
    const calculateTrend = (reports) => {
      if (reports.length < 4) return 0;
      const recent = reports.slice(0, Math.ceil(reports.length / 2));
      const older = reports.slice(Math.ceil(reports.length / 2));

      const recentAvg =
        recent.reduce((acc, r) => acc + calculateRiskScore(r), 0) /
        recent.length;
      const olderAvg =
        older.reduce((acc, r) => acc + calculateRiskScore(r), 0) / older.length;

      return olderAvg > 0 ? ((recentAvg - olderAvg) / olderAvg) * 100 : 0;
    };

    return {
      summary: {
        totalReports,
        highRiskReports,
        criticalFlows,
        avgImpactScore: avgImpactScore.toFixed(1),
        riskTrend: calculateTrend(reports),
        lastAnalysis: reports[0]?.createdAt,
      },
      riskDistribution,
      timelineData,
      flowAnalysis: [], // Can be enhanced based on available data
      recommendations: [], // Can be enhanced based on available data
      metadata: {
        timeframe,
        generatedAt: new Date().toISOString(),
        reportCount: totalReports,
      },
    };
  },

  dashboardData: null,
}));
