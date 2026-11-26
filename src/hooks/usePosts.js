import { useCallback, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createPost, deletePost, fetchPostDetails, fetchPosts, updatePost } from "../features/posts/postsThunks";
import { feedKey, selectFeedEntry, selectPostDetails, selectPostsForFeed } from "../features/posts/postsSelectors";

export function usePosts(page, search) {
  const dispatch = useDispatch();
  const key = feedKey(page, search);
  const entry = useSelector((state) => selectFeedEntry(state, key));
  const items = useSelector((state) => selectPostsForFeed(state, key));

  useEffect(() => {
    if (!entry || entry.status === "idle") dispatch(fetchPosts({ page, search }));
  }, [dispatch, page, search, entry?.status]);

  const refetch = useCallback(
    () => dispatch(fetchPosts({ page, search, force: true })),
    [dispatch, page, search]
  );
  const hasData = Boolean(entry && (entry.lastFetched || entry.ids.length));

  return {
    data: hasData ? { items, total: entry.total, fromCache: entry.fromCache } : undefined,
    isLoading: !hasData && (!entry || entry.status === "idle" || entry.status === "loading"),
    isFetching: entry?.status === "loading",
    isError: entry?.status === "failed",
    error: entry?.error ? { message: entry.error } : null,
    refetch,
  };
}

export function usePost(id) {
  const dispatch = useDispatch();
  const key = String(id);
  const data = useSelector((state) => selectPostDetails(state, key));
  const status = useSelector((state) => state.posts.detailStatus[key] || "idle");
  const message = useSelector((state) => state.posts.detailErrors[key]);

  useEffect(() => {
    if (id) dispatch(fetchPostDetails({ id: key }));
  }, [dispatch, id, key]);

  const refetch = useCallback(
    () => dispatch(fetchPostDetails({ id: key, force: true })),
    [dispatch, key]
  );

  return {
    data,
    isLoading: !data && (status === "idle" || status === "loading"),
    isError: status === "failed",
    error: message ? { message } : null,
    refetch,
  };
}

function usePostMutation(operation, thunk) {
  const dispatch = useDispatch();
  const status = useSelector((state) => state.postMutations[operation].status);
  const message = useSelector((state) => state.postMutations[operation].error);
  const mutate = useCallback((arg, callbacks = {}) => {
    dispatch(thunk(arg)).unwrap().then(
      (value) => callbacks.onSuccess?.(value),
      (error) => callbacks.onError?.(error)
    );
  }, [dispatch, thunk]);
  return {
    mutate,
    isPending: status === "loading",
    isError: status === "failed",
    isSuccess: status === "succeeded",
    error: message ? { message } : null,
  };
}

export const useCreatePost = () => usePostMutation("create", createPost);
export const useUpdatePost = () => usePostMutation("update", updatePost);
export const useDeletePost = () => usePostMutation("remove", deletePost);
