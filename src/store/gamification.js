import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useGamificationStore = create(
  persist(
    (set, get) => ({
      tasks: {
        createOrganization: false,
        connectRepository: false,
        scanRepository: false,
        askQuestion: false,
        createPRs: false,
      },
      prCount: 0,
      discountClaimed: false,

      // Actions
      completeTask: (taskName) => {
        set((state) => ({
          tasks: {
            ...state.tasks,
            [taskName]: true,
          },
        }));
      },

      incrementPRCount: () => {
        set((state) => ({
          prCount: state.prCount + 1,
          tasks: {
            ...state.tasks,
            createPRs: state.prCount + 1 >= 3,
          },
        }));
      },

      claimDiscount: () => {
        const { tasks } = get();
        const allTasksCompleted = Object.values(tasks).every(
          (completed) => completed
        );

        if (allTasksCompleted) {
          set({ discountClaimed: true });
          return true;
        }
        return false;
      },

      resetTasks: () => {
        set({
          tasks: {
            createOrganization: false,
            connectRepository: false,
            scanRepository: false,
            askQuestion: false,
            createPRs: false,
          },
          prCount: 0,
          discountClaimed: false,
        });
      },
    }),
    {
      name: 'gamification-storage',
    }
  )
);

export { useGamificationStore };
