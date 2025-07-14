import { baseUrl, Get } from '.';
import { UserCredentials } from '../config/helpers/local-storage-helper';

// Get commits with pagination and filtering
export const GetCommits = async (params) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(`${baseUrl}/commits`, Authorization, params);
  } catch (error) {
    console.log(error);
    throw error;
  }
};

// Get daily progress analytics
export const GetDailyAnalytics = async (repositoryId, days = 30) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(`${baseUrl}/commits/analytics/daily`, Authorization, {
      repositoryId,
      days,
    });
  } catch (error) {
    console.log(error);
    throw error;
  }
};

// Get commits by date range
export const GetCommitsByDateRange = async (
  repositoryId,
  startDate,
  endDate
) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(`${baseUrl}/commits/date-range`, Authorization, {
      repositoryId,
      startDate,
      endDate,
    });
  } catch (error) {
    console.log(error);
    throw error;
  }
};

// Get standup data
export const GetStandupData = async (repositoryId, days = 1) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(`${baseUrl}/commits/standup`, Authorization, {
      repositoryId,
      days,
    });
  } catch (error) {
    console.log(error);
    throw error;
  }
};

// Get module activity analytics
export const GetModuleActivity = async (repositoryId, days = 30) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(`${baseUrl}/commits/modules/activity`, Authorization, {
      repositoryId,
      days,
    });
  } catch (error) {
    console.log(error);
    throw error;
  }
};

// Search commits using semantic search
export const SearchCommits = async (repositoryId, query, limit = 10) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(`${baseUrl}/commits/search`, Authorization, {
      repositoryId,
      query,
      limit,
    });
  } catch (error) {
    console.log(error);
    throw error;
  }
};
