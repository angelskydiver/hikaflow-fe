import { baseUrl, Get, Post } from '.';
import { UserCredentials } from '../config/helpers/local-storage-helper';

// Helper function to get authorization header with validation
const getAuthHeader = () => {
  const credentials = UserCredentials();
  if (!credentials || !credentials.Authorization) {
    throw new Error('Authorization header is missing');
  }
  return credentials.Authorization;
};

// Helper function to make GET request with auth and query params
const makeGetRequestWithAuthAndParams = async (url, queryParams = {}) => {
  const Authorization = getAuthHeader();
  const params = new URLSearchParams(queryParams).toString();
  const fullUrl = params ? `${url}?${params}` : url;
  return await Get(fullUrl, Authorization);
};

// Helper function to make POST request with auth
const makePostRequestWithAuth = async (url, payload) => {
  const Authorization = getAuthHeader();
  return await Post(url, payload, Authorization);
};

export const generateWeeklyReport = async (payload) => {
  return await makePostRequestWithAuth(
    `${baseUrl}/reports/weekly/generate`,
    payload
  );
};

export const getWeeklyReport = async (queryParams) => {
  return await makeGetRequestWithAuthAndParams(
    `${baseUrl}/reports/weekly`,
    queryParams
  );
};

export const getTeamWeeklyReport = async (teamId, queryParams = {}) => {
  return await makeGetRequestWithAuthAndParams(
    `${baseUrl}/reports/team/${teamId}/weekly`,
    queryParams
  );
};

export const getContributorWeeklyReport = async (
  accountId,
  queryParams = {}
) => {
  return await makeGetRequestWithAuthAndParams(
    `${baseUrl}/reports/contributor/${accountId}/weekly`,
    queryParams
  );
};

export const getProjectWeeklyReport = async (
  repositoryId,
  queryParams = {}
) => {
  return await makeGetRequestWithAuthAndParams(
    `${baseUrl}/reports/project/${repositoryId}/weekly`,
    queryParams
  );
};

export const getWeeklyReportById = async (reportId) => {
  const Authorization = getAuthHeader();
  return await Get(`${baseUrl}/reports/report/${reportId}`, Authorization);
};

export const getOrganizationWeeklyReport = async (
  organizationId,
  queryParams = {}
) => {
  return await makeGetRequestWithAuthAndParams(
    `${baseUrl}/reports/organization/${organizationId}/weekly`,
    queryParams
  );
};

export const getReportHistory = async (queryParams) => {
  return await makeGetRequestWithAuthAndParams(
    `${baseUrl}/reports/history`,
    queryParams
  );
};

export const getTeamsActivitySummary = async (organizationId) => {
  const Authorization = getAuthHeader();
  return await Get(
    `${baseUrl}/reports/teams/activity-summary?organizationId=${organizationId}`,
    Authorization
  );
};

export const listWeeklyReports = async (queryParams) => {
  return await makeGetRequestWithAuthAndParams(
    `${baseUrl}/reports/weekly`,
    queryParams
  );
};
