import { baseUrl, Delete, Get, Post } from '.';
import { UserCredentials } from '../config/helpers/local-storage-helper';

export const listTeamsByOrganization = async (organizationId) => {
  const { Authorization } = UserCredentials();
  return await Get(
    `${baseUrl}/teams/by-organization/${organizationId}`,
    Authorization
  );
};

export const defineOrganizationHierarchy = async (organizationId, payload) => {
  const { Authorization } = UserCredentials();
  return await Post(
    `${baseUrl}/teams/organization/${organizationId}/hierarchy`,
    payload,
    Authorization
  );
};

export const addTeamMember = async (teamId, payload) => {
  const { Authorization } = UserCredentials();
  return await Post(
    `${baseUrl}/teams/${teamId}/members`,
    payload,
    Authorization
  );
};

export const createTeam = async (payload) => {
  const { Authorization } = UserCredentials();
  return await Post(`${baseUrl}/teams`, payload, Authorization);
};

export const createTeamRole = async (teamId, payload) => {
  const { Authorization } = UserCredentials();
  return await Post(`${baseUrl}/teams/${teamId}/roles`, payload, Authorization);
};

export const linkTeamRepository = async (teamId, payload) => {
  const { Authorization } = UserCredentials();
  return await Post(
    `${baseUrl}/teams/${teamId}/repositories`,
    payload,
    Authorization
  );
};

export const listTeamsByRepository = async (repositoryId) => {
  const { Authorization } = UserCredentials();
  return await Get(
    `${baseUrl}/teams/by-repository/${repositoryId}`,
    Authorization
  );
};

export const unlinkTeamRepository = async (
  teamId,
  repositoryId,
  requestedByAccountId
) => {
  const { Authorization } = UserCredentials();
  return await Delete(
    `${baseUrl}/teams/${teamId}/repositories/${repositoryId}`,
    { requestedByAccountId },
    Authorization
  );
};

export const removeTeamMember = async (
  teamId,
  accountId,
  requestedByAccountId
) => {
  const { Authorization } = UserCredentials();
  return await Delete(
    `${baseUrl}/teams/${teamId}/members/${accountId}`,
    { requestedByAccountId },
    Authorization
  );
};
