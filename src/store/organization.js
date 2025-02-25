import { create } from 'zustand';
import {
  AcceptInvitation,
  CreateOrganization,
  GetOrganizationInvitations,
  InviteUserToOrganization,
  OrganizationExist,
  OrganizationInfo,
} from '../service/organization';

export const useOrganizationStore = create((set, get) => ({
  isOrganizationExist: false,
  organizationId: '',
  isAdmin: false,
  role: 'MEMBER',
  invitations: [],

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
        role: resp.role,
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
  inviteUserToOrganization: async (payload) => {
    try {
      return await InviteUserToOrganization(payload);
    } catch (error) {
      console.log(error);
    }
  },

  async getOrganizationInvitations(orgId) {
    try {
      let invitations = await GetOrganizationInvitations(orgId);
      set({ invitations });
    } catch (error) {
      console.log(error);
    }
  },
}));
