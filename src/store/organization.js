import { create } from 'zustand';
import {
  AcceptInvitation,
  CreateOrganization,
  OrganizationExist,
  OrganizationInfo,
} from '../service/organization';

export const useOrganizationStore = create((set, get) => ({
  isOrganizationExist: false,
  organizationId: '',
  isAdmin: false,

  createOrganization: async (payload) => {
    try {
      return await CreateOrganization(payload);
    } catch (error) {
      console.log(error);
    }
  },

  organizationExist: async () => {
    try {
      let resp = await OrganizationExist();
      console.log('pink response', resp);
      set({
        isOrganizationExist: resp.organizationExist,
        organizationId: resp.organizationId,
        isAdmin: resp.isAdmin,
      });
    } catch (error) {
      console.log(error);
    }
  },

  organizationInfo: async (id) => {
    try {
      return await OrganizationInfo(id);
    } catch (error) {
      console.log(error);
    }
  },

  acceptInvitation: async (id) => {
    try {
      return await AcceptInvitation(id);
    } catch (error) {
      console.log(error.message);
    }
  },
}));
