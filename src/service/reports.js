import { baseUrl, Get, Post } from '.';
import { UserCredentials } from '../config/helpers/local-storage-helper';

export const generateWeeklyReport = async (payload) => {
  const { Authorization } = UserCredentials();
  return await Post(
    `${baseUrl}/reports/weekly/generate`,
    payload,
    Authorization
  );
};

export const getWeeklyReport = async (queryParams) => {
  const { Authorization } = UserCredentials();
  const params = new URLSearchParams(queryParams).toString();
  return await Get(`${baseUrl}/reports/weekly?${params}`, Authorization);
};

export const getTeamWeeklyReport = async (teamId, queryParams = {}) => {
  const { Authorization } = UserCredentials();
  const params = new URLSearchParams(queryParams).toString();
  return await Get(
    `${baseUrl}/reports/team/${teamId}/weekly?${params}`,
    Authorization
  );
};

export const getContributorWeeklyReport = async (
  accountId,
  queryParams = {}
) => {
  const { Authorization } = UserCredentials();
  const params = new URLSearchParams(queryParams).toString();
  return await Get(
    `${baseUrl}/reports/contributor/${accountId}/weekly?${params}`,
    Authorization
  );
};

export const getProjectWeeklyReport = async (
  repositoryId,
  queryParams = {}
) => {
  const { Authorization } = UserCredentials();
  const params = new URLSearchParams(queryParams).toString();
  return await Get(
    `${baseUrl}/reports/project/${repositoryId}/weekly?${params}`,
    Authorization
  );
};

export const getWeeklyReportById = async (reportId) => {
  const { Authorization } = UserCredentials();
  return await Get(`${baseUrl}/reports/report/${reportId}`, Authorization);
};

export const getOrganizationWeeklyReport = async (
  organizationId,
  queryParams = {}
) => {
  const { Authorization } = UserCredentials();
  const params = new URLSearchParams(queryParams).toString();
  return await Get(
    `${baseUrl}/reports/organization/${organizationId}/weekly?${params}`,
    Authorization
  );
};

export const getReportHistory = async (queryParams) => {
  const { Authorization } = UserCredentials();
  const params = new URLSearchParams(queryParams).toString();
  return await Get(`${baseUrl}/reports/history?${params}`, Authorization);
};

export const getTeamsActivitySummary = async (organizationId) => {
  const { Authorization } = UserCredentials();
  return await Get(
    `${baseUrl}/reports/teams/activity-summary?organizationId=${organizationId}`,
    Authorization
  );
};

export const listWeeklyReports = async (queryParams) => {
  const { Authorization } = UserCredentials();
  const params = new URLSearchParams(queryParams).toString();
  return await Get(`${baseUrl}/reports/weekly?${params}`, Authorization);
};
