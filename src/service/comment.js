import { baseUrl, Get } from '.';
import { UserCredentials } from '../config/helpers/local-storage-helper';

export const FetchRepositoryComments = async (params) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(`${baseUrl}/comments/get`, Authorization, params);
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const FetchRepositoryDuplicatedCode = async (params) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/comments/getDuplicatedCode`,
      Authorization,
      params
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};
