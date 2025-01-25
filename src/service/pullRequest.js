import { baseUrl, Get } from '.';
import { UserCredentials } from '../config/helpers/local-storage-helper';

export const FetchRecentPullRequests = async () => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(`${baseUrl}/pullRequest/recent`, Authorization);
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const FetchPullRequests = async (params) => {
  try {
    console.log('this is called?: ', params);
    let { Authorization } = UserCredentials();
    return await Get(`${baseUrl}/pullRequest/recent`, Authorization, params);
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const FetchPrReport = async (id) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(`${baseUrl}/executiveReport/fetch/${id}`, Authorization);
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const FetchPrCommits = async (id, prNumber) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/pullRequest/${id}/${prNumber}/commits`,
      Authorization
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};
