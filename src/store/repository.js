import { create } from 'zustand';
import {
  AccountRepositories,
  FetchGithubRepositories,
  FetchGithubRepositoryBranches,
  FetchRepositoryInfo,
  GetRepositoryStatsById,
  RegisterRepository,
  RepositoryStats,
  UpdateRepository,
} from '../service/repository';

export const useRepositoryStore = create((set, get) => ({
  repositories: [],
  repositoriesMapping: null,
  dashboardStats: null,
  githubRepositories: [],
  gitHubRepositoryBranches: [],
  selectedRepoInfo: null,
  repositoryStats: null,

  async accountRepositories() {
    try {
      let { repositories } = await AccountRepositories();
      set({
        repositories,
        repositoriesMapping: repositories.map((data) => ({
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

  async fetchGithubRepositories() {
    try {
      let repositories = await FetchGithubRepositories();
      console.log('repositories: ', repositories);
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
}));
