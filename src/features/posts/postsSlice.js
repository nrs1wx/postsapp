import { createSlice } from "@reduxjs/toolkit";
import { createPost, deletePost, fetchPostDetails, fetchPosts, updatePost } from "./postsThunks";

const initialState = {
  entities: {},
  detailStatus: {},
  detailErrors: {},
  detailRequestIds: {},
  detailFetchedAt: {},
  detailFromCache: {},
};

const postsSlice = createSlice({
  name: "posts",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPosts.fulfilled, (state, action) => {
        for (const post of action.payload.items) state.entities[String(post.id)] = post;
      })
      .addCase(fetchPostDetails.pending, (state, action) => {
        const key = String(typeof action.meta.arg === "object" ? action.meta.arg.id : action.meta.arg);
        state.detailStatus[key] = "loading";
        state.detailErrors[key] = null;
        state.detailRequestIds[key] = action.meta.requestId;
      })
      .addCase(fetchPostDetails.fulfilled, (state, action) => {
        const key = action.payload.id;
        if (state.detailRequestIds[key] !== action.meta.requestId) return;
        state.entities[key] = action.payload.post;
        state.detailFromCache[key] = action.payload.fromCache;
        state.detailStatus[key] = "succeeded";
        state.detailFetchedAt[key] = Date.now();
      })
      .addCase(fetchPostDetails.rejected, (state, action) => {
        const key = String(typeof action.meta.arg === "object" ? action.meta.arg.id : action.meta.arg);
        if (state.detailRequestIds[key] !== action.meta.requestId) return;
        state.detailStatus[key] = action.meta.aborted ? "idle" : "failed";
        state.detailErrors[key] = action.meta.aborted ? null : action.payload || action.error.message;
      })
      .addCase(createPost.fulfilled, (state, action) => {
        if (action.payload?.id != null) state.entities[String(action.payload.id)] = action.payload;
      })
      .addCase(updatePost.fulfilled, (state, action) => {
        if (action.payload?.id != null) state.entities[String(action.payload.id)] = action.payload;
      })
      .addCase(deletePost.fulfilled, (state, action) => {
        delete state.entities[action.payload];
        delete state.detailStatus[action.payload];
        delete state.detailErrors[action.payload];
        delete state.detailFetchedAt[action.payload];
        delete state.detailFromCache[action.payload];
      });
  },
});

export default postsSlice.reducer;
