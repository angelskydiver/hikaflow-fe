import { create } from 'zustand';
import { setToLocalStorage } from '../config/helpers/local-storage-helper';
import {
  Login,
  RegisterCred,
  Signup,
  UpdatePassword,
  VerificationCode,
  VerifyAccount,
} from '../service/auth';

export const useAuthStore = create((set, get) => ({
  signup: async (payload) => {
    try {
      console.log('payload form store: ', payload);
      return await Signup(payload);
    } catch (error) {
      console.log(error);
      throw error; // Re-throw the error so the component can handle it
    }
  },

  login: async (payload) => {
    try {
      let { user, account, access_token, ...rest } = await Login(payload);
      setToLocalStorage({
        accountId: account,
        userId: user.id,
        accessToken: `${access_token}`,
      });
      return { account: user.account, ...rest };
    } catch (error) {
      console.log(error);
    }
  },

  verifyAccount: async (payload) => {
    try {
      let resp = await VerifyAccount(payload);
      console.log(resp);
      if (!resp || !resp?.user) return { success: false };
      let { user, account, access_token } = resp;
      setToLocalStorage({
        accountId: account,
        userId: user.id,
        accessToken: `${access_token}`,
      });
      return { success: true, ...resp };
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  verificationCode: async (payload) => {
    try {
      return await VerificationCode(payload);
    } catch (error) {
      console.log(error);
    }
  },

  updatePassword: async (payload) => {
    try {
      return await UpdatePassword(payload);
    } catch (error) {
      console.log(error);
    }
  },

  registerCred: async (payload) => {
    try {
      console.log('from store: ', payload);
      let creds = await RegisterCred(payload);
      console.log(creds);
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  logout: () => {
    set(() => ({
      accountId: '',
      userId: '',
      accessToken: '',
    }));
    localStorage.removeItem('accountId');
    localStorage.removeItem('userId');
    localStorage.removeItem('accessToken');
  },
}));
