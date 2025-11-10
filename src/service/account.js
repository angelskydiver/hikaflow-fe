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

// Helper function to make authorized requests
const makeAuthorizedRequest = async (method, url, data = null) => {
  const Authorization = getAuthHeader();
  switch (method) {
    case 'GET':
      return await Get(url, Authorization);
    case 'POST':
      return await Post(url, data, Authorization);
    case 'DELETE':
      return await Delete(url, data || {}, Authorization);
    default:
      throw new Error(`Unsupported HTTP method: ${method}`);
  }
};

export const getGitContributorNames = async (accountId) => {
  return await makeAuthorizedRequest(
    'GET',
    `${baseUrl}/account/${accountId}/git-contributor-names`
  );
};

export const addGitContributorName = async (accountId, name) => {
  return await makeAuthorizedRequest(
    'POST',
    `${baseUrl}/account/${accountId}/git-contributor-names`,
    { name }
  );
};

export const deleteGitContributorName = async (accountId, id) => {
  return await makeAuthorizedRequest(
    'DELETE',
    `${baseUrl}/account/${accountId}/git-contributor-names/${id}`
  );
};

