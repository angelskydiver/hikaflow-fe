import { create } from 'zustand';
import { commitService } from '../service/commitService';

export const useCommitStore = create((set, get) => ({
  // State
  commits: [],
  totalPages: 0,
  currentPage: 1,
  loading: false,
  error: null,
  dailyAnalytics: null,
  standupData: null,
  searchResults: [],

  // Actions
  fetchCommits: async (repositoryId, page = 1, limit = 20, filters = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await commitService.getCommits(repositoryId, {
        page,
        limit,
        ...filters,
      });

      if (response.success) {
        set({
          commits: response.data.commits,
          totalPages: response.data.totalPages,
          currentPage: response.data.page,
          loading: false,
        });
      } else {
        set({ error: 'Failed to fetch commits', loading: false });
      }
    } catch (error) {
      console.error('Error fetching commits:', error);
      set({ error: error.message, loading: false });
    }
  },

  fetchDailyAnalytics: async (repositoryId, days = 30) => {
    try {
      const response = await commitService.getDailyAnalytics(
        repositoryId,
        days
      );

      if (response.success) {
        set({ dailyAnalytics: response.data });
      }
    } catch (error) {
      console.error('Error fetching daily analytics:', error);
    }
  },

  fetchStandupData: async (repositoryId, days = 1) => {
    set({ loading: true, error: null });
    try {
      const response = await commitService.getStandupData(repositoryId, days);

      if (response.success) {
        set({ standupData: response.data, loading: false });
      } else {
        set({ error: 'Failed to fetch standup data', loading: false });
      }
    } catch (error) {
      console.error('Error fetching standup data:', error);
      set({ error: error.message, loading: false });
    }
  },

  searchCommits: async (query, repositoryId, limit = 10) => {
    set({ loading: true, error: null });
    try {
      const response = await commitService.searchCommits(
        query,
        repositoryId,
        limit
      );

      if (response.success) {
        set({
          searchResults: response.data,
          commits: response.data, // Show search results in the main commits list
          loading: false,
        });
      } else {
        set({ error: 'Failed to search commits', loading: false });
      }
    } catch (error) {
      console.error('Error searching commits:', error);
      set({ error: error.message, loading: false });
    }
  },

  getCommitsByDateRange: async (repositoryId, startDate, endDate) => {
    set({ loading: true, error: null });
    try {
      const response = await commitService.getCommitsByDateRange(
        repositoryId,
        startDate,
        endDate
      );

      if (response.success) {
        set({ commits: response.data, loading: false });
      } else {
        set({ error: 'Failed to fetch commits by date range', loading: false });
      }
    } catch (error) {
      console.error('Error fetching commits by date range:', error);
      set({ error: error.message, loading: false });
    }
  },

  getModuleActivity: async (repositoryId, days = 30) => {
    try {
      const response = await commitService.getModuleActivity(
        repositoryId,
        days
      );

      if (response.success) {
        // Store module activity data in dailyAnalytics for now
        set((state) => ({
          dailyAnalytics: {
            ...state.dailyAnalytics,
            moduleActivity: response.data,
          },
        }));
      }
    } catch (error) {
      console.error('Error fetching module activity:', error);
    }
  },

  // Reset state
  resetCommits: () => {
    set({
      commits: [],
      totalPages: 0,
      currentPage: 1,
      loading: false,
      error: null,
      searchResults: [],
    });
  },

  // Clear errors
  clearError: () => {
    set({ error: null });
  },
}));
