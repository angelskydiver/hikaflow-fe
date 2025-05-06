import { create } from 'zustand';
import {
  AskQuestion,
  FetchDocumentation,
  FetchFileStructure,
  FetchImpactAnalysisDetail,
  FetchImpactAnalysisReports,
  FetchSavedQuestion,
  SavedAssistedQuestion,
  ScanFile,
  ScanStatus,
} from '../service/documentation';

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
    set({
      repoScanStatus: scanStatusResponse.status,
      repositoryScanProgress:
        (scanStatusResponse.totalFilesScanned / scanStatusResponse.totalFiles) *
        100,
    });
  },

  async askQuestion(repositoryId, question) {
    let response = await AskQuestion(repositoryId, question);
    set({ answer: response });
    return response;
  },

  async fetchSavedQuestion(repositoryId) {
    let savedQuestions = await FetchSavedQuestion(repositoryId);
    set({ savedQuestions: savedQuestions });
  },

  async savedAssistedQuestion(questionId, currentStatus) {
    let { savedQuestions } = get();
    // let question = savedQuestions.find(data => data.id == questionId)
    await SavedAssistedQuestion(questionId);
    set({
      savedQuestions: savedQuestions.map((data) =>
        data.id == questionId
          ? { ...data, isStarred: currentStatus }
          : { ...data }
      ),
    });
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
        page,
        limit,
        total: response.total || 0,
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
}));
