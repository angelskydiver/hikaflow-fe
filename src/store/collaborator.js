import { create } from 'zustand';
import {
  FetchCollaboratorProfile,
  FetchCollaborators,
} from '../service/collaborator';

export const useCollaboratorStore = create((set) => ({
  collaborators: [],
  selectedCollaborator: null,
  collaboratorProfile: null,
  organizationAverages: null,
  loading: false,
  error: null,

  fetchCollaborators: async (organizationId) => {
    try {
      set({ loading: true, error: null });
      const response = await FetchCollaborators(organizationId);
      set({
        collaborators: response.collaborators,
        organizationAverages: response.organizationAverages,
        loading: false,
      });
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  },

  fetchCollaboratorProfile: async (collaboratorId, organizationId) => {
    try {
      set({ loading: true, error: null });
      const profile = await FetchCollaboratorProfile(
        collaboratorId,
        organizationId
      );
      set({ collaboratorProfile: profile, loading: false });
      return profile;
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  },

  setSelectedCollaborator: (collaborator) => {
    set({ selectedCollaborator: collaborator });
  },

  resetCollaboratorProfile: () => {
    set({ collaboratorProfile: null });
  },
}));
