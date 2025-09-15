import { baseUrl, Get, Post } from '.';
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

export const IgnoreComment = async (commentId, ignoreReason) => {
  try {
    let { Authorization } = UserCredentials();
    //
    return await Post(
      `${baseUrl}/comments/ignore`,
      {
        commentId,
        ignoreReason,
      },
      Authorization
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const UnignoreComment = async (commentId) => {
  try {
    let { Authorization } = UserCredentials();
    return await Post(
      `${baseUrl}/comments/unignore`,
      {
        commentId,
      },
      Authorization
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const ReformatCommentAnalysis = async (commentId) => {
  try {
    let { Authorization } = UserCredentials();
    return await Post(
      `${baseUrl}/comments/${commentId}/reformat`,
      {},
      Authorization
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};
