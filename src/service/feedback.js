import { baseUrl, Post, Put } from '.';
import { UserCredentials } from '../config/helpers/local-storage-helper';

export const CollectIgnoreFeedback = async (data) => {
  try {
    let { Authorization } = UserCredentials();
    return await Post(`${baseUrl}/feedback/ignore`, Authorization, data);
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const DisableAnalysisRule = async (data) => {
  try {
    let { Authorization } = UserCredentials();
    return await Post(`${baseUrl}/feedback/disable-rule`, data, Authorization);
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const EnableAnalysisRule = async (data) => {
  try {
    let { Authorization } = UserCredentials();
    return await Put(`${baseUrl}/feedback/enable-rule`, Authorization, data);
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const GetIgnoreFeedback = async (organizationId, daysBack = 7) => {
  try {
    let { Authorization } = UserCredentials();
    return await Post(
      `${baseUrl}/feedback/ignore-feedback?organizationId=${organizationId}&daysBack=${daysBack}`,
      Authorization,
      {}
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

