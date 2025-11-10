import { baseUrl, Delete, Get, Post } from '.';
import { UserCredentials } from '../config/helpers/local-storage-helper';

// Helper function to get authorization header with validation
const getAuthHeader = () => {
  const credentials = UserCredentials();
  if (!credentials || !credentials.Authorization) {
    throw new Error('Authorization token is missing');
  }
  return credentials.Authorization;
};

// Helper function to make GET request with auth
const makeGetRequestWithAuth = async (url) => {
  const Authorization = getAuthHeader();
  return await Get(url, Authorization);
};

// Helper function to make POST request with auth
const makePostRequestWithAuth = async (url, payload) => {
  const Authorization = getAuthHeader();
  return await Post(url, payload, Authorization);
};

// Helper function to make DELETE request with auth
const makeDeleteRequestWithAuth = async (url, data) => {
  const Authorization = getAuthHeader();
  return await Delete(url, data, Authorization);
};

export const listTeamsByOrganization = async (organizationId) => {
  return await makeGetRequestWithAuth(
    `${baseUrl}/teams/by-organization/${organizationId}`
  );
};

export const defineOrganizationHierarchy = async (organizationId, payload) => {
  return await makePostRequestWithAuth(
    `${baseUrl}/teams/organization/${organizationId}/hierarchy`,
    payload
  );
};

export const addTeamMember = async (teamId, payload) => {
  return await makePostRequestWithAuth(
    `${baseUrl}/teams/${teamId}/members`,
    payload
  );
};

export const createTeam = async (payload) => {
  return await makePostRequestWithAuth(`${baseUrl}/teams`, payload);
};

export const createTeamRole = async (teamId, payload) => {
  return await makePostRequestWithAuth(
    `${baseUrl}/teams/${teamId}/roles`,
    payload
  );
};

export const linkTeamRepository = async (teamId, payload) => {
  return await makePostRequestWithAuth(
    `${baseUrl}/teams/${teamId}/repositories`,
    payload
  );
};

export const listTeamsByRepository = async (repositoryId) => {
  return await makeGetRequestWithAuth(
    `${baseUrl}/teams/by-repository/${repositoryId}`
  );
};

export const unlinkTeamRepository = async (
  teamId,
  repositoryId,
  requestedByAccountId
) => {
  return await makeDeleteRequestWithAuth(
    `${baseUrl}/teams/${teamId}/repositories/${repositoryId}`,
    { requestedByAccountId }
  );
};

export const removeTeamMember = async (
  teamId,
  accountId,
  requestedByAccountId
) => {
  return await makeDeleteRequestWithAuth(
    `${baseUrl}/teams/${teamId}/members/${accountId}`,
    { requestedByAccountId }
  );
};
