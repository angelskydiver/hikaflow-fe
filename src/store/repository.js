import { create } from 'zustand';
import {
  AccountRepositories,
  FetchGithubRepositories,
  FetchGithubRepositoryBranches,
  FetchRepositoryInfo,
  GetRepositorySettings,
  GetRepositoryStatsById,
  RegisterRepository,
  RepositoryStats,
  UpdateRepository,
  UpdateRepositorySettings,
} from '../service/repository';

export const useRepositoryStore = create((set, get) => ({
  repositories: [],
  repositoriesMapping: null,
  dashboardStats: null,
  githubRepositories: [],
  gitHubRepositoryBranches: [],
  selectedRepoInfo: null,
  repositoryStats: null,
  repositorySettingsDB: [],
  repositorySettings: [],

  async accountRepositories() {
    try {
      let { repositories } = await AccountRepositories();
      set({
        repositories,
        repositoriesMapping: repositories.find((data) => data.role == 'ADMIN')
          ? [
              {
                isAdmin: true,
                label: repositories.find((data) => data.role == 'ADMIN').name,
                value: repositories.find((data) => data.role == 'ADMIN').id,
              },
            ]
          : repositories.map((data) => ({
              isAdmin: data.isAdmin,
              label: data.name,
              value: data.id,
            })),
      });
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  async fetchRepositoryStats() {
    try {
      let dashboardStats = await RepositoryStats();
      set({ dashboardStats });
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  async getRepositoryStatsById(id) {
    try {
      let stats = await GetRepositoryStatsById(id);
      set({ repositoryStats: stats });
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  async fetchGithubRepositories(params) {
    try {
      let repositories = await FetchGithubRepositories(params);
      if (!repositories) return;
      set({
        githubRepositories: repositories.repositories.map((data) => ({
          label: data.name,
          value: data.repositoryId,
          ...data,
        })),
      });
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  async fetchGithubRepositoryBranches(params) {
    try {
      let { branches } = await FetchGithubRepositoryBranches(params);
      set({
        gitHubRepositoryBranches: branches.map((data) => ({
          label: data.name,
          value: data.name,
          ...data,
        })),
      });
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  async registerRepository(payload) {
    try {
      let registered = await RegisterRepository(payload);
      console.log('repository registered: ', registered);
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  async fetchRepositoryInfo(id, orgId) {
    try {
      let { repository } = await FetchRepositoryInfo(id, orgId);
      set({ selectedRepoInfo: repository });
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  async updateRepository(id, payload) {
    try {
      await UpdateRepository(id, payload);
      set({ selectedRepoInfo: { ...get().selectedRepoInfo, ...payload } });
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  async getRepositorySettings(repositoryId) {
    let repositorySettings = await GetRepositorySettings(repositoryId);

    set({
      repositorySettingsDB: repositorySettings,
      repositorySettings: get().groupByCategory(repositorySettings),
    });
    return get().groupByCategory(repositorySettings);
  },

  async updateRepositorySettings(id) {
    let updatedSettings = get().repositorySettingsDB.map((data) =>
      data.id === id ? { ...data, active: !data.active } : data
    );
    set({
      repositorySettings: get().groupByCategory(updatedSettings),
    });
    return await UpdateRepositorySettings(id);
  },

  groupByCategory(elements) {
    const grouped = [];

    // Iterate through each element to group them by category
    elements.forEach((element) => {
      // Check if the category already exists in the grouped array
      let categoryGroup = grouped.find(
        (group) => group.category === element.category
      );

      if (!categoryGroup) {
        // If the category doesn't exist, create a new group
        categoryGroup = {
          category: element.category,
          settings: [],
        };
        grouped.push(categoryGroup);
      }

      // Add the current element's key, description, and active to the settings array
      categoryGroup.settings.push({
        ...element,
        key: element.key,
        description: element.description,
        active: element.active,
        icon: 'getIconForCategory(element.category)', // Dummy icon generator function
      });
    });

    return grouped;
  },
}));
