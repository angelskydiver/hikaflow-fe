import { baseUrl, Get, Post } from '.';
import { UserCredentials } from '../config/helpers/local-storage-helper';

export const CreateOrganization = async (payload) => {
  try {
    let { Authorization } = UserCredentials();
    await Post(`${baseUrl}/organization/create`, payload, Authorization);
  } catch (error) {
    console.error('Error in CreateOrganization:', error);
    throw error;
  }
};

export const OrganizationExist = async () => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(`${baseUrl}/organization/isExist`, Authorization);
  } catch (error) {
    console.log(error);
  }
};

export const OrganizationInfo = async (id) => {
  try {
    return await Get(`${baseUrl}/organization/info/${id}`);
  } catch (error) {
    console.log(error);
  }
};

export const AcceptInvitation = async (id) => {
  try {
    let { Authorization } = UserCredentials();
    return await Post(
      `${baseUrl}/organization/accept/invitation/${id}`,
      null,
      Authorization
    );
  } catch (error) {
    console.log(error);
  }
};

export const InviteUserToOrganization = async (payload) => {
  try {
    let { Authorization } = UserCredentials();
    return await Post(
      `${baseUrl}/organization/invite/user`,
      payload,
      Authorization
    );
  } catch (error) {
    console.log(error);
  }
};

export const GetOrganizationInvitations = async (id) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/organization/invitations/${id}`,
      Authorization
    );
  } catch (error) {
    console.log(error);
  }
};

export const getOrganizationInsights = async (organizationId) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/organization/insights/${organizationId}`,
      Authorization
    );
  } catch (error) {
    throw new Error('Failed to fetch organization insights');
  }
};

export const GetOrganizationMembers = async (organizationId) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/organization/members/${organizationId}`,
      Authorization
    );
  } catch (error) {
    console.log(error);
  }
};
