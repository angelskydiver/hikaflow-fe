import { create } from 'zustand';
import {
  CommentStatusMapping,
  CommentTypeMapping,
  DuplicatedCodeType,
} from '../config/constants/comment';
import {
  FetchRepositoryComments,
  FetchRepositoryDuplicatedCode,
} from '../service/comment';

export const useCommentStore = create((set, get) => ({
  comments: [],
  commentCount: 0,
  duplicatedCodeCount: 0,
  duplicatedCode: [],

  async fetchRepositoryComments(params) {
    try {
      let { comments, commentCount } = await FetchRepositoryComments(params);
      set({
        comments: comments.map((data) => ({
          ...data,
          type: CommentTypeMapping[data.type],
          status: CommentStatusMapping[data.status],
        })),
        commentCount,
      });
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  async fetchRepositoryDuplicatedCode(params) {
    try {
      let { comments, commentCount } = await FetchRepositoryDuplicatedCode(
        params
      );
      set({
        duplicatedCode: comments.map((data) => ({
          ...data,
          type: DuplicatedCodeType[data.type],
        })),
        duplicatedCodeCount: commentCount,
      });
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
}));
