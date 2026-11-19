import { useState } from "react";
import { Link, Navigate, useLocation, useSearchParams } from "react-router-dom";
import { usePosts, useCreatePost } from "../hooks/usePosts";
import { useOnlineStatus } from "../hooks/useOnlineStatus";
import { PAGE_SIZE } from "../services/api";
import { useAuth } from "../context/AuthContext";
import PostForm from "../components/PostForm";
import CacheNotice from "../components/CacheNotice";
import PostSkeletons from "../components/PostSkeletons";

export default function Posts() {
  const { user } = useAuth();
  const isOnline = useOnlineStatus();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page")) || 1;
  const search = params.get("search") || "";
  const [searchText, setSearchText] = useState(search);
  const [showForm, setShowForm] = useState(false);

  const { data, isLoading, isError, error, isFetching, refetch } = usePosts(page, search);
  const createMutation = useCreatePost();

  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;

  function handleSearch(event) {
    event.preventDefault();
    const next = {};
    if (searchText.trim()) {
      next.search = searchText.trim();
    }
    setParams(next);
  }

  function goToPage(newPage) {
    const next = {};
    if (search) {
      next.search = search;
    }
    next.page = String(newPage);
    setParams(next);
  }

  function handleCreate(values) {
    createMutation.mutate(values, {
      onSuccess: () => setShowForm(false),
    });
  }

  if (isError && !data && !isOnline) {
    return (
      <Navigate
        to="/offline"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  return (
    <div>
      <section className="hero">
        <div>
          <h1>Posts</h1>
          <p>Browse, search and manage posts. Everything you open stays available offline.</p>
          {data && <span className="chip chip-light">{data.total} posts</span>}
        </div>
        {user && !showForm && (
          <button onClick={() => setShowForm(true)} disabled={!isOnline}>
            New post
          </button>
        )}
      </section>

      {user && !isOnline && (
        <p className="hint">Creating posts is unavailable while you are offline.</p>
      )}

      {showForm && (
        <PostForm
          submitLabel="Create"
          onSubmit={handleCreate}
          onCancel={() => setShowForm(false)}
          isSubmitting={createMutation.isPending}
        />
      )}
      {createMutation.isError && <p className="error">{createMutation.error.message}</p>}
      {createMutation.isSuccess && (
        <p className="success">Post created. The list was refreshed from the server.</p>
      )}

      <form className="search-form" onSubmit={handleSearch}>
        <input
          type="search"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Search posts"
          aria-label="Search posts"
        />
        <button type="submit">Search</button>
      </form>

      <CacheNotice fromCache={data?.fromCache} />

      {isLoading && <PostSkeletons />}

      {isError && (
        <div className="card">
          <p className="error">{error.message}</p>
          <button onClick={() => refetch()}>Try again</button>
        </div>
      )}

      {data && data.items.length === 0 && (
        <div className="empty">
          <div className="empty-icon" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.5" y2="16.5" />
            </svg>
          </div>
          <h2>No posts found</h2>
          <p>Try a different search term or clear the search.</p>
        </div>
      )}

      {data && data.items.length > 0 && (
        <ul className="list">
          {data.items.map((post) => (
            <li key={post.id}>
              <Link to={`/posts/${post.id}`} className="post-card">
                <span className="post-badge">{post.id}</span>
                <span className="post-content">
                  <span className="post-title">{post.title}</span>
                  <span className="post-body">{post.body}</span>
                  <span className="post-meta">Author #{post.userId}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {data && (
        <div className="pagination">
          <button disabled={page <= 1} onClick={() => goToPage(page - 1)}>
            Previous
          </button>
          <span>
            Page {page} of {totalPages} {isFetching && "(updating...)"}
          </span>
          <button disabled={page >= totalPages} onClick={() => goToPage(page + 1)}>
            Next
          </button>
        </div>
      )}
    </div>
  );
}
