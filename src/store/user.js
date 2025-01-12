import { create } from 'zustand';
import { FetchUserInfo } from '../service/user';

export const useUserStore = create((set, get) => ({
  user: null,
  account: null,

  fetchUserInfo: async () => {
    try {
      let user = await FetchUserInfo();

      let account = user.account;
      delete user.account;
      console.log('user, account:: ', user, account);
      set({ user, account: account });
    } catch (error) {
      console.log(error);
    }
  },
}));
