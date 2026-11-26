import { configureStore } from "@reduxjs/toolkit";
import postsReducer from "../features/posts/postsSlice";
import postFeedsReducer from "../features/posts/postFeedsSlice";
import postMutationsReducer from "../features/posts/postMutationsSlice";

export const store = configureStore({
  reducer: {
    posts: postsReducer,
    postFeeds: postFeedsReducer,
    postMutations: postMutationsReducer,
  },
});
