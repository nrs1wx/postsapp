import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  fetchPosts as fetchPostsRequest,
  fetchPost as fetchPostRequest,
  createPost as createPostRequest,
  updatePost as updatePostRequest,
  deletePost as deletePostRequest,
} from "../../services/api";
import { feedKey } from "./postsSelectors";

export const fetchPosts = createAsyncThunk(
  "posts/fetchList",
  async ({ page, search }, { signal, rejectWithValue }) => {
    try {
      const result = await fetchPostsRequest({ page, search, signal });
      return { ...result, page, search, key: feedKey(page, search) };
    } catch (error) {
      return rejectWithValue(error.message || "Could not load posts.");
    }
  },
  {
    condition: ({ page, search, force = false }, { getState }) => {
      const entry = getState().postFeeds.queries[feedKey(page, search)];
      if (force) return true;
      if (entry?.status === "loading") return false;
      return !entry || entry.status !== "succeeded" || Date.now() - entry.lastFetched > 60_000;
    },
  }
);

export const fetchPostDetails = createAsyncThunk(
  "posts/fetchDetails",
  async (arg, { signal, rejectWithValue }) => {
    const id = typeof arg === "object" ? arg.id : arg;
    try {
      return { id: String(id), ...(await fetchPostRequest(id, signal)) };
    } catch (error) {
      return rejectWithValue(error.message || "Could not load this post.");
    }
  },
  {
    condition: (arg, { getState }) => {
      const id = typeof arg === "object" ? arg.id : arg;
      const force = typeof arg === "object" && arg.force;
      if (force) return true;
      const key = String(id);
      const posts = getState().posts;
      if (posts.detailStatus[key] === "loading") return false;
      return !posts.detailFetchedAt[key] || Date.now() - posts.detailFetchedAt[key] > 60_000;
    },
  }
);

export const createPost = createAsyncThunk(
  "posts/create",
  async (data, { rejectWithValue }) => {
    try { return await createPostRequest(data); }
    catch (error) { return rejectWithValue(error.message || "Could not create the post."); }
  }
);

export const updatePost = createAsyncThunk(
  "posts/update",
  async ({ id, data }, { rejectWithValue }) => {
    try { return await updatePostRequest({ id, data }); }
    catch (error) { return rejectWithValue(error.message || "Could not update the post."); }
  }
);

export const deletePost = createAsyncThunk(
  "posts/delete",
  async (id, { rejectWithValue }) => {
    try { await deletePostRequest(id); return String(id); }
    catch (error) { return rejectWithValue(error.message || "Could not delete the post."); }
  }
);
