import { create } from 'zustand';
import {
  CommentStatusMapping,
  CommentTypeMapping,
} from '../config/constants/comment';
import { FetchRepositoryComments } from '../service/comment';

export const useCommentStore = create((set, get) => ({
  comments: [],
  commentCount: 0,

  async fetchRepositoryComments(params) {
    try {
      console.log('Fetching comments');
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
}));
