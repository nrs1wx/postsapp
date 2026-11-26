import { createSelector } from "@reduxjs/toolkit";

export const feedKey = (page, search) => `${Number(page) || 1}|${String(search || "").trim()}`;
export const selectPostEntities = (state) => state.posts.entities;
export const selectPostById = (state, id) => state.posts.entities[String(id)] || null;
export const selectFeedEntry = (state, key) => state.postFeeds.queries[key] || null;

export const selectPostsForFeed = createSelector(
  [selectFeedEntry, selectPostEntities],
  (entry, entities) => entry?.ids.map((id) => entities[id]).filter(Boolean) || []
);

export const selectFeedCounts = createSelector(
  [selectFeedEntry, selectPostsForFeed],
  (entry, posts) => ({ total: entry?.total || 0, loaded: posts.length })
);

export const selectPostDetails = createSelector(
  [selectPostById, (state, id) => state.posts.detailFromCache[String(id)]],
  (post, fromCache) => post ? { post, fromCache: Boolean(fromCache) } : undefined
);
