import { baseUrl, Get } from '.';
import { UserCredentials } from '../config/helpers/local-storage-helper';

export const FetchCollaborators = async (organizationId) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/repositoryScan/collaborators/${organizationId}`,
      Authorization
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const FetchCollaboratorProfile = async (
  collaboratorId,
  organizationId
) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/repositoryScan/collaborator-profile/${collaboratorId}/${organizationId}`,
      Authorization
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};
