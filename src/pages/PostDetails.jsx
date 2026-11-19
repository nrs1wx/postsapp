import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import { usePost, useUpdatePost, useDeletePost } from "../hooks/usePosts";
import { useOnlineStatus } from "../hooks/useOnlineStatus";
import { useAuth } from "../context/AuthContext";
import PostForm from "../components/PostForm";
import CacheNotice from "../components/CacheNotice";

export default function PostDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const isOnline = useOnlineStatus();
  const [editing, setEditing] = useState(false);

  const { data, isLoading, isError, error, refetch } = usePost(id);
  const updateMutation = useUpdatePost();
  const deleteMutation = useDeletePost();
  const post = data?.post;

  function handleUpdate(values) {
    updateMutation.mutate(
      { id, data: values },
      { onSuccess: () => setEditing(false) }
    );
  }

  function handleDelete() {
    deleteMutation.mutate(id, {
      onSuccess: () => navigate("/posts"),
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

  if (isLoading) {
    return <p>Loading post...</p>;
  }

  if (isError) {
    return (
      <div className="card">
        <p className="error">{error.message}</p>
        <div className="row">
          <button onClick={() => refetch()}>Try again</button>
          <Link to="/posts" className="link-button">
            Back to posts
          </Link>
        </div>
      </div>
    );
  }

  if (!post || !post.id) {
    return (
      <div>
        <p>Post not found.</p>
        <Link to="/posts">Back to posts</Link>
      </div>
    );
  }

  return (
    <div>
      <Link to="/posts" className="back-link">
        Back to posts
      </Link>

      <CacheNotice fromCache={data.fromCache} />

      {editing ? (
        <PostForm
          initialValues={post}
          submitLabel="Save"
          onSubmit={handleUpdate}
          onCancel={() => setEditing(false)}
          isSubmitting={updateMutation.isPending}
        />
      ) : (
        <article className="card post-article">
          <div className="chips">
            <span className="chip">Post #{post.id}</span>
            <span className="chip">Author #{post.userId}</span>
          </div>
          <h1>{post.title}</h1>
          <p className="post-text">{post.body}</p>
          {user && (
            <>
              <div className="row">
                <button onClick={() => setEditing(true)} disabled={!isOnline}>
                  Edit
                </button>
                <button
                  className="danger"
                  onClick={handleDelete}
                  disabled={deleteMutation.isPending || !isOnline}
                >
                  {deleteMutation.isPending ? "Deleting..." : "Delete"}
                </button>
              </div>
              {!isOnline && (
                <p className="hint">Editing and deleting are unavailable while you are offline.</p>
              )}
            </>
          )}
        </article>
      )}

      {updateMutation.isError && <p className="error">{updateMutation.error.message}</p>}
      {deleteMutation.isError && <p className="error">{deleteMutation.error.message}</p>}
    </div>
  );
}
