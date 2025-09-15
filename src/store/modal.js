import { create } from 'zustand';

export const useModalStore = create((set, get) => ({
  showRegisterRepositoryModal: false,
  showUpdateBaseRepositoryModal: false,
  showCreateOrganizationModal: false,
  showPrSummaryModal: false,
  showPrReportModal: false,
  showDuplicateCodeModal: false,
  showCodeDetailsModal: false,
  prSummary: null,
  prReport: null,

  duplicateCode: {},
  codeDetails: null,
  selectedComment: null,

  handleRegisterRepositoryModal(value) {
    set({ showRegisterRepositoryModal: value });
  },

  handleUpdateBaseRepositoryModal(value) {
    set({ showUpdateBaseRepositoryModal: value });
  },

  handleCreateOrganizationModal(value) {
    set({ showCreateOrganizationModal: value });
  },

  handlePrSummaryModal(value) {
    set({ showPrSummaryModal: value });
  },

  setPrSummary(value) {
    set({ prSummary: value });
  },

  handlePrReportModal(value) {
    set({ showPrReportModal: value });
  },

  setPrReport(value) {
    set({ prReport: value });
  },

  handleShowDuplicateCodeModal(value, duplicateCode = {}) {
    set({ showDuplicateCodeModal: value, duplicateCode });
  },

  handleCodeDetailsModal(value, codeDetails = null) {
    set({ showCodeDetailsModal: value, codeDetails });
  },

  setSelectedComment(comment) {
    set({ selectedComment: comment });
  },
}));
