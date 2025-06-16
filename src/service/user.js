import { baseUrl, Get } from '.';
import { UserCredentials } from '../config/helpers/local-storage-helper';

export const FetchUserInfo = async () => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(`${baseUrl}/users/getUserInfo`, Authorization);
  } catch (error) {
    console.log(error);
  }
};

const baseUrlUser = `${baseUrl}/users`;

export const GetUserTaskProgress = async () => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(`${baseUrlUser}/task-progress`, Authorization);
  } catch (error) {
    console.error('Error fetching user task progress:', error);
    throw error;
  }
};

// Helper function to refresh task progress after completing actions
export const RefreshTaskProgress = async () => {
  try {
    const progress = await GetUserTaskProgress();

    // Dispatch custom event to notify components about task progress update
    window.dispatchEvent(
      new CustomEvent('taskProgressUpdated', {
        detail: progress,
      })
    );

    return progress;
  } catch (error) {
    console.error('Error refreshing task progress:', error);
    throw error;
  }
};
