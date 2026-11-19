const BASE_URL = "https://jsonplaceholder.typicode.com";

export const PAGE_SIZE = 10;

async function request(path, options = {}) {
  const init = { ...options };
  if (options.body) {
    init.headers = { "Content-Type": "application/json" };
  }
  const response = await fetch(`${BASE_URL}${path}`, init);
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  return response;
}

function isFromCache(response) {
  return response.headers.get("x-sw-cache") === "hit";
}

export async function fetchPosts({ page, search, signal }) {
  const params = new URLSearchParams({ _page: page, _limit: PAGE_SIZE });
  if (search) {
    params.set("q", search);
  }
  const response = await request(`/posts?${params.toString()}`, { signal });
  const items = await response.json();
  const total = Number(response.headers.get("x-total-count")) || items.length;
  return { items, total, fromCache: isFromCache(response) };
}

export async function fetchPost(id, signal) {
  const response = await request(`/posts/${id}`, { signal });
  const post = await response.json();
  return { post, fromCache: isFromCache(response) };
}

export async function createPost(data) {
  const response = await request("/posts", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return response.json();
}

export async function updatePost({ id, data }) {
  const response = await request(`/posts/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
  return response.json();
}

export async function deletePost(id) {
  await request(`/posts/${id}`, { method: "DELETE" });
  return id;
}
