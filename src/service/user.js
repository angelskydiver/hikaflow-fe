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
