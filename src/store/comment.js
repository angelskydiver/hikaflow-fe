import { create } from 'zustand';
import {
  CommentStatusMapping,
  CommentTypeMapping,
  DuplicatedCodeType,
} from '../config/constants/comment';
import {
  FetchRepositoryComments,
  FetchRepositoryDuplicatedCode,
  IgnoreComment,
  ReformatCommentAnalysis,
  UnignoreComment,
} from '../service/comment';

export const useCommentStore = create((set, get) => ({
  comments: [],
  commentCount: 0,
  duplicatedCodeCount: 0,
  duplicatedCode: [],
  loading: false,

  async fetchRepositoryComments(params) {
    try {
      set({ loading: true });
      let { comments, commentCount } = await FetchRepositoryComments(params);
      set({
        comments: comments.map((data) => ({
          ...data,
          type: CommentTypeMapping[data.type],
          status: CommentStatusMapping[data.status],
        })),
        commentCount,
        loading: false,
      });
    } catch (error) {
      console.log(error);
      set({ loading: false });
      throw error;
    }
  },

  async fetchRepositoryDuplicatedCode(params) {
    try {
      set({ loading: true });
      let { comments, commentCount } = await FetchRepositoryDuplicatedCode(
        params
      );
      set({
        duplicatedCode: comments.map((data) => ({
          ...data,
          type: DuplicatedCodeType[data.type],
        })),
        duplicatedCodeCount: commentCount,
        loading: false,
      });
    } catch (error) {
      console.log(error);
      set({ loading: false });
      throw error;
    }
  },

  async ignoreComment(commentId, ignoreReason) {
    try {
      set({ loading: true });
      await IgnoreComment(commentId, ignoreReason);

      // Update the comment in the local state
      const { comments } = get();
      const updatedComments = comments.map((comment) =>
        comment.id === commentId
          ? { ...comment, isIgnored: true, ignoreReason, status: 'OUTDATED' }
          : comment
      );

      set({ comments: updatedComments, loading: false });
      return { success: true };
    } catch (error) {
      console.log(error);
      set({ loading: false });
      throw error;
    }
  },

  async unignoreComment(commentId) {
    try {
      set({ loading: true });
      await UnignoreComment(commentId);

      // Update the comment in the local state
      const { comments } = get();
      const updatedComments = comments.map((comment) =>
        comment.id === commentId
          ? { ...comment, isIgnored: false, ignoreReason: null, status: 'OPEN' }
          : comment
      );

      set({ comments: updatedComments, loading: false });
      return { success: true };
    } catch (error) {
      console.log(error);
      set({ loading: false });
      throw error;
    }
  },

  updateComment(updatedComment) {
    const { comments } = get();
    const updatedComments = comments.map((comment) =>
      comment.id === updatedComment.id ? updatedComment : comment
    );
    set({ comments: updatedComments });
  },

  async reformatCommentAnalysis(commentId) {
    try {
      set({ loading: true });
      const updatedComment = await ReformatCommentAnalysis(commentId);

      // Update the comment in the local state
      const { comments } = get();
      const updatedComments = comments.map((comment) =>
        comment.id === commentId ? updatedComment : comment
      );

      set({ comments: updatedComments, loading: false });
      return updatedComment;
    } catch (error) {
      console.log(error);
      set({ loading: false });
      throw error;
    }
  },
}));
