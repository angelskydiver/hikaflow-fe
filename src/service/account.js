import { baseUrl, Delete, Get, Post } from '.';
import { UserCredentials } from '../config/helpers/local-storage-helper';

export const getGitContributorNames = async (accountId) => {
  const { Authorization } = UserCredentials();
  return await Get(
    `${baseUrl}/account/${accountId}/git-contributor-names`,
    Authorization
  );
};

export const addGitContributorName = async (accountId, name) => {
  const { Authorization } = UserCredentials();
  return await Post(
    `${baseUrl}/account/${accountId}/git-contributor-names`,
    { name },
    Authorization
  );
};

export const deleteGitContributorName = async (accountId, id) => {
  const { Authorization } = UserCredentials();
  return await Delete(
    `${baseUrl}/account/${accountId}/git-contributor-names/${id}`,
    {},
    Authorization
  );
};

