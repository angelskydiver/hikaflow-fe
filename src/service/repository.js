import { baseUrl, Get, Post, Put } from '.';
import { UserCredentials } from '../config/helpers/local-storage-helper';

export const AccountRepositories = async () => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/repository/accountRepositories`,
      Authorization
    );
  } catch (error) {
    throw error;
  }
};

export const RepositoryStats = async () => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(`${baseUrl}/repository/stats`, Authorization);
  } catch (error) {
    throw error;
  }
};

export const GetRepositoryStatsById = async (id) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(`${baseUrl}/repository/${id}/stats`, Authorization);
  } catch (error) {
    throw error;
  }
};

export const FetchGithubRepositories = async (params) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(`${baseUrl}/repository/github`, Authorization, params);
  } catch (error) {
    throw error;
  }
};

export const FetchGithubRepositoryBranches = async (params) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/repository/github/branches`,
      Authorization,
      params
    );
  } catch (error) {
    throw error;
  }
};

export const RegisterRepository = async (body) => {
  try {
    let { Authorization } = UserCredentials();
    return await Post(`${baseUrl}/repository/register`, body, Authorization);
  } catch (error) {
    throw error;
  }
};

export const FetchRepositoryInfo = async (repositoryId, orgId) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/repository/${repositoryId}/${orgId}`,
      Authorization
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const UpdateRepository = async (repositoryId, payload) => {
  try {
    let { Authorization } = UserCredentials();
    return await Put(
      `${baseUrl}/repository/${repositoryId}`,
      payload,
      Authorization
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const GetRepositorySettings = async (repositoryId) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/repository/settings/${repositoryId}`,
      Authorization
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const UpdateRepositorySettings = async (
  settingId,
  customData = null
) => {
  try {
    let { Authorization } = UserCredentials();
    return await Put(
      `${baseUrl}/repository/updateRepositorySettings/${settingId}`,
      customData,
      Authorization
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const CreateRepositorySettings = async (repositoryId, payload) => {
  try {
    let { Authorization } = UserCredentials();
    return await Post(
      `${baseUrl}/repository/createRepositorySetting/${repositoryId}`,
      payload,
      Authorization
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const GetRepositoryThreads = async (repositoryId) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/repositoryScan/threads/${repositoryId}`,
      Authorization
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const GetThreadDetails = async (threadId) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/repositoryScan/thread/${threadId}`,
      Authorization
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const StarQuestion = async (questionId) => {
  try {
    let { Authorization } = UserCredentials();
    return await Put(
      `${baseUrl}/repositoryScan/question/${questionId}/star`,
      null,
      Authorization
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const UnstarQuestion = async (questionId) => {
  try {
    let { Authorization } = UserCredentials();
    return await Put(
      `${baseUrl}/repositoryScan/question/${questionId}/unstar`,
      null,
      Authorization
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};
