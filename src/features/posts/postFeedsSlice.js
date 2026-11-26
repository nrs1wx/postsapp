import { createSlice } from "@reduxjs/toolkit";
import { createPost, deletePost, fetchPosts, updatePost } from "./postsThunks";
import { feedKey } from "./postsSelectors";

const initialState = { queries: {} };
const emptyQuery = () => ({ ids: [], total: 0, fromCache: false, status: "idle", error: null, requestId: null, lastFetched: 0 });
const markStale = (state) => {
  for (const entry of Object.values(state.queries)) {
    entry.status = "idle";
    entry.lastFetched = 0;
  }
};

const postFeedsSlice = createSlice({
  name: "postFeeds",
  initialState,
  reducers: {
    invalidatePostFeeds(state) { markStale(state); },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPosts.pending, (state, action) => {
        const { page, search } = action.meta.arg;
        const key = feedKey(page, search);
        const entry = state.queries[key] || (state.queries[key] = emptyQuery());
        entry.status = "loading";
        entry.error = null;
        entry.requestId = action.meta.requestId;
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        const entry = state.queries[action.payload.key];
        if (!entry || entry.requestId !== action.meta.requestId) return;
        entry.ids = action.payload.items.map((post) => String(post.id));
        entry.total = action.payload.total;
        entry.fromCache = action.payload.fromCache;
        entry.status = "succeeded";
        entry.lastFetched = Date.now();
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        if (action.meta.condition) return;
        const { page, search } = action.meta.arg;
        const key = feedKey(page, search);
        const entry = state.queries[key];
        if (!entry || entry.requestId !== action.meta.requestId) return;
        entry.status = action.meta.aborted ? "idle" : "failed";
        entry.error = action.meta.aborted ? null : action.payload || action.error.message;
      })
      .addMatcher(
        (action) => createPost.fulfilled.match(action) || updatePost.fulfilled.match(action) || deletePost.fulfilled.match(action),
        (state) => markStale(state)
      );
  },
});

export const { invalidatePostFeeds } = postFeedsSlice.actions;
export default postFeedsSlice.reducer;
