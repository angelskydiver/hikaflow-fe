import { create } from 'zustand';

export const useModalStore = create((set, get) => ({
  showRegisterRepositoryModal: false,
  showUpdateBaseRepositoryModal: false,
  showCreateOrganizationModal: false,
  showPrSummaryModal: false,
  showPrReportModal: false,

  prSummary: null,
  prReport: null,

  handleRegisterRepositoryModal(value) {
    console.log('value', value);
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
    console.log('from store: ', value);
    set({ prSummary: value });
  },

  handlePrReportModal(value) {
    set({ showPrReportModal: value });
  },

  setPrReport(value) {
    console.log('from store: ', value);
    set({ prReport: value });
  },
}));
