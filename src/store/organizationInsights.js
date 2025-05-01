import { create } from 'zustand';
import { getOrganizationInsights } from './../service/organization';

export const useOrganizationInsightsStore = create((set) => ({
  insights: null,
  loading: false,
  error: null,

  fetchOrganizationInsights: async (organizationId) => {
    try {
      set({ loading: true, error: null });
      const data = await getOrganizationInsights(organizationId);
      set({ insights: data, loading: false });
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  },

  resetInsights: () => {
    set({ insights: null, loading: false, error: null });
  },
}));
