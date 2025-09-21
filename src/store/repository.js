import { create } from 'zustand';
import {
  AccountRepositories,
  CreateRepositorySettings,
  FetchGithubRepositories,
  FetchGithubRepositoryBranches,
  FetchRepositoryInfo,
  GetRepositorySettings,
  GetRepositoryStatsById,
  GetRepositoryThreads,
  GetThreadDetails,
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
  hasActiveSubscription: false,
  threads: [],
  currentThread: null,

  async accountRepositories() {
    try {
      let { repositories } = await AccountRepositories();

      localStorage.setItem('organizationId', repositories[0].id);
      repositories[0]?.subscriptions.length &&
        localStorage.setItem(
          'subscriptionId',
          repositories[0]?.subscriptions[
            repositories[0]?.subscriptions?.length - 1
          ].id
        );

      // Check if any subscription is active
      const hasActiveSubscription = repositories[0]?.subscriptions?.some(
        (sub) => sub.isActive === true
      );

      set({
        repositories,
        repositoriesMapping: repositories.find((data) => data.role === 'ADMIN')
          ? [
              {
                isAdmin: true,
                label: repositories.find((data) => data.role === 'ADMIN').name,
                value: repositories.find((data) => data.role === 'ADMIN').id,
              },
            ]
          : repositories.map((data) => ({
              isAdmin: data.isAdmin,
              label: data.name,
              value: data.id,
            })),
        hasActiveSubscription,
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

  async updateRepositorySettings(id, customData = null) {
    let updatedSettings = get().repositorySettingsDB.map((data) => {
      if (data.id === id) {
        if (customData) {
          // Update custom data (like customPrompt)
          return { ...data, ...customData };
        } else {
          // Toggle active status
          return { ...data, active: !data.active };
        }
      }
      return data;
    });

    set({
      repositorySettingsDB: updatedSettings,
      repositorySettings: get().groupByCategory(updatedSettings),
    });

    if (customData) {
      // For custom data updates, we need to call a different API endpoint
      return await UpdateRepositorySettings(id, customData);
    } else {
      // For toggle updates
      return await UpdateRepositorySettings(id);
    }
  },

  async createRepositorySettings(repositoryId, settings) {
    try {
      const result = await CreateRepositorySettings(repositoryId, settings);
      // Refresh settings after creating new ones
      await get().getRepositorySettings(repositoryId);
      return result;
    } catch (error) {
      console.log(error);
      throw error;
    }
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

  async fetchRepositoryThreads(repositoryId) {
    try {
      const threads = await GetRepositoryThreads(repositoryId);
      set({ threads });
      return threads;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  async fetchThreadDetails(threadId) {
    try {
      const thread = await GetThreadDetails(threadId);

      // Check for stored analysis steps for the latest question
      const storedStepsKey = `analysis_steps_${threadId}_latest`;
      const storedSteps = sessionStorage.getItem(storedStepsKey);

      if (storedSteps && thread.questions && thread.questions.length > 0) {
        try {
          const analysisSteps = JSON.parse(storedSteps);
          // Attach to the most recent question (first in the array since it's ordered by createdAt desc)
          thread.questions[0].analysisSteps = analysisSteps;

          // Clean up the session storage
          sessionStorage.removeItem(storedStepsKey);
        } catch (e) {
          console.warn('Failed to parse stored analysis steps:', e);
        }
      }

      set({ currentThread: thread });
      return thread;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  async toggleStarQuestion(questionId) {
    try {
      // await StarQuestion(questionId);
      // Update the starred status in the current thread
      const currentThread = get().currentThread;
      console.log('currentThread', currentThread);
      if (currentThread) {
        const updatedQuestions = currentThread.questions.map((q) =>
          q.id === questionId ? { ...q, isStarred: !q.isStarred } : q
        );
        set({
          currentThread: { ...currentThread, questions: updatedQuestions },
        });
      }
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  async unstarQuestion(questionId) {
    try {
      // await UnstarQuestion(questionId);
      // Update the starred status in the current thread
      const currentThread = get().currentThread;
      if (currentThread) {
        const updatedQuestions = currentThread.questions.map((q) =>
          q.id === questionId ? { ...q, isStarred: false } : q
        );
        set({
          currentThread: { ...currentThread, questions: updatedQuestions },
        });
      }
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  setCurrentThread(thread) {
    set({ currentThread: thread });
  },
}));
