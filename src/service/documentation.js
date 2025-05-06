import { baseUrl, Get, Post, Put } from '.';
import { UserCredentials } from '../config/helpers/local-storage-helper';

export const FetchDocumentation = async (params) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/repositoryScan/fileContent`,
      Authorization,
      params
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const FetchFileStructure = async (repositoryId) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/repositoryScan/structure/${repositoryId}`,
      Authorization
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const ScanFile = async (repositoryName) => {
  try {
    let { Authorization } = UserCredentials();
    return await Post(
      `${baseUrl}/repositoryScan/${repositoryName}`,
      null,
      Authorization
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const ScanStatus = async (repositoryName) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/repositoryScan/scanStatus/${repositoryName}`,
      Authorization
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const AskQuestion = (repositoryId, payload) => {
  try {
    let { Authorization } = UserCredentials();
    return Post(
      `${baseUrl}/repositoryScan/askQuestion/${repositoryId}`,
      payload,
      Authorization
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const FetchSavedQuestion = (repositoryId) => {
  try {
    let { Authorization } = UserCredentials();
    return Get(
      `${baseUrl}/repositoryScan/savedQuestions/${repositoryId}`,
      Authorization
    );
  } catch (error) {
    console.log(error.message);
  }
};

export const SavedAssistedQuestion = (repositoryId) => {
  try {
    let { Authorization } = UserCredentials();
    return Put(
      `${baseUrl}/repositoryScan/savedQuestions/${repositoryId}`,
      null,
      Authorization
    );
  } catch (error) {
    console.log(error.message);
  }
};

export const FetchImpactAnalysisReports = async (
  repositoryId,
  page = 1,
  limit = 10
) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/repositoryScan/regressionReports/${repositoryId}`,
      Authorization,
      { page, limit }
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const FetchImpactAnalysisDetail = async (reportId) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/repositoryScan/regressionReports/detail/${reportId}`,
      Authorization
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};
