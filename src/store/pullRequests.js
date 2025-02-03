import { create } from 'zustand';
import {
  FetchPrCommits,
  FetchPrReport,
  FetchPullRequests,
  FetchRecentPullRequests,
} from '../service/pullRequest';

export const usePullRequestStore = create((set, get) => ({
  recentPullRequests: [],
  pullRequests: [],
  prCommits: [],
  totalCount: 0,
  currentPage: 1,
  totalPages: 0,
  reportTabs: {
    CONTRIBUTORS: 'Contributors',
    COMMENTS: 'Comments',
    COMMITS: 'Commits',
  },

  prReport: {
    summary: {
      added: 0,
      modified: 2,
      codeChurn: {
        hotSpots: { files: [] },
        codeChurn: {
          files: [
            {
              fileName: 'routes/teamAuth.js',
              description: 'This file has high modification frequency.',
              modificationCount: 2,
            },
          ],
        },
      },
      complexityAndDuplication: {
        complexity: {
          files: [
            {
              fileName: 'routes/teamAuth.js',
              description:
                'High complexity due to multiple conditionals and error handling within a single function.',
              functionName:
                "router.post('/register', verifyAdmin, async (req, res)",
            },
            {
              fileName: 'routes/teamAuth.js',
              description:
                'High complexity due to multiple conditionals, error handling, and token generation logic.',
              functionName: "router.post('/login', async (req, res)",
            },
          ],
          percentage: 25,
        },
        duplication: { files: [], percentage: 0 },
      },
      contributorsAndCodeOwnership: {
        contributors: {
          list: [{ commitCount: 3, contributor: 'mudassir693' }],
        },
        codeOwnership: {
          files: [
            {
              fileName: 'routes/teamAuth.js',
              contributors: [
                {
                  commitUrls: [
                    'https://github.com/mudassir693/Node.js-foodPandaCloneBE/commit/1f86696c33d0507948cc626f7683d8d78e34ae79',
                    'https://github.com/mudassir693/Node.js-foodPandaCloneBE/commit/0da6027bc1393b2d2ce38b845ed41351d3d1bd5f',
                  ],
                  commitCount: 2,
                  contributor: 'mudassir693',
                },
              ],
            },
            {
              fileName: 'config/ElasticSearchConfig.js',
              contributors: [
                {
                  commitUrls: [
                    'https://github.com/mudassir693/Node.js-foodPandaCloneBE/commit/cbc85186706de176c73593f769a5915c4aa9f696',
                  ],
                  commitCount: 1,
                  contributor: 'mudassir693',
                },
              ],
            },
          ],
        },
      },
    },
  },

  fetchRecentPullRequests: async () => {
    try {
      let pullRequests = await FetchRecentPullRequests();
      if (!pullRequests) return;
      set({ recentPullRequests: pullRequests.pullRequests });
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  fetchPullRequests: async (payload) => {
    try {
      let { pullRequests, totalPRs } = await FetchPullRequests(payload);
      set({ pullRequests: pullRequests, totalCount: totalPRs });
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  async fetchPrReport(id) {
    try {
      set((state) => ({
        reportTabs: {
          CONTRIBUTORS: 'Contributors',
          COMMENTS: 'Comments',
          COMMITS: 'Commits',
        },
      }));
      let report = await FetchPrReport(id);
      let commits = await FetchPrCommits(report.repository.id, report.prNumber);
      set((state) => ({
        prReport: report,
        prCommits: commits,
        ...(report.codeReview && {
          reportTabs: { ...state.reportTabs, CODE_OVERVIEW: 'Code Overview' },
        }),
      }));
    } catch (error) {}
  },

  async fetchPrCommits(id) {
    try {
      let commits = await FetchPrCommits(id);
      set({ prCommits: commits });
    } catch (error) {
      console.log(error);
    }
  },
}));
