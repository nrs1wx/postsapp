import { createSlice } from "@reduxjs/toolkit";
import { createPost, deletePost, updatePost } from "./postsThunks";

const initialOperation = () => ({ status: "idle", error: null });
const initialState = { create: initialOperation(), update: initialOperation(), remove: initialOperation() };
const operations = [
  ["create", createPost],
  ["update", updatePost],
  ["remove", deletePost],
];

const postMutationsSlice = createSlice({
  name: "postMutations",
  initialState,
  reducers: {
    clearMutationError(state, action) {
      const operation = state[action.payload];
      if (operation) operation.error = null;
    },
  },
  extraReducers: (builder) => {
    for (const [key, thunk] of operations) {
      builder
        .addCase(thunk.pending, (state) => { state[key].status = "loading"; state[key].error = null; })
        .addCase(thunk.fulfilled, (state) => { state[key].status = "succeeded"; })
        .addCase(thunk.rejected, (state, action) => {
          state[key].status = action.meta.aborted ? "idle" : "failed";
          state[key].error = action.meta.aborted ? null : action.payload || action.error.message;
        });
    }
  },
});

export const { clearMutationError } = postMutationsSlice.actions;
export default postMutationsSlice.reducer;
