import { baseUrl, Post } from '.';
import { UserCredentials } from '../config/helpers/local-storage-helper';

export const Signup = async (payload) => {
  try {
    return await Post(`${baseUrl}/users/register`, payload);
  } catch (error) {
    console.log(error);
    throw error; // Re-throw the error so the frontend can handle it
  }
};

export const Login = async (payload) => {
  try {
    console.log('payload: ', payload);
    return await Post(`${baseUrl}/users/login`, payload);
  } catch (error) {
    console.log(error);
  }
};

export const VerifyAccount = async (payload) => {
  try {
    return await Post(`${baseUrl}/users/verifyEmail`, payload);
  } catch (error) {
    console.log(error);
  }
};

export const VerificationCode = async (payload) => {
  try {
    return await Post(`${baseUrl}/users/verificationCode`, payload);
  } catch (error) {
    console.log(error);
  }
};

export const UpdatePassword = async (payload) => {
  try {
    return await Post(`${baseUrl}/users/updatePassword`, payload);
  } catch (error) {
    console.log(error);
  }
};

export const RegisterCred = async (payload) => {
  try {
    console.log(payload);
    let { Authorization } = UserCredentials();
    return await Post(
      `${baseUrl}/accountCredentials/register`,
      payload,
      Authorization
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};
