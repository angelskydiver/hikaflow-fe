import { baseUrl, Get, Post } from '.';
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

export const FetchFileStructure = async (scanId) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/repositoryScan/structure/${scanId}`,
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

export const scanStatus = async (repositoryName) => {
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
