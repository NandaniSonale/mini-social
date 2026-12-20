import { useEffect, useState } from "react";
import { api } from "../api";
import CreatePost from "../components/CreatePost";
import PostCard from "../components/PostCard";

const PAGE_SIZE = 5;

export default function Feed({ user, onLoginRequired }) {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadPosts(nextPage = 1) {
    setLoading(true);
    setError("");
    try {
      const data = await api(`/posts?page=${nextPage}&limit=${PAGE_SIZE}`);
      setPosts((current) => nextPage === 1 ? data.posts : [...current, ...data.posts]);
      setPage(nextPage);
      setHasMore(data.hasMore);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPosts(1);
  }, []);

  function updatePost(updated) {
    setPosts((current) => current.map((post) => post._id === updated._id ? updated : post));
  }

  return (
    <main className="feed">
      {user && <CreatePost user={user} onPostCreated={(post) => setPosts((current) => [post, ...current])} />}
      <div className="section-title">
        <h2>All Posts</h2>
        <span>Public feed</span>
      </div>
      {error && <div className="error">{error}</div>}
      {loading && posts.length === 0 && <div className="status">Loading posts...</div>}
      {!loading && posts.length === 0 && <div className="status">No posts yet. Be the first to share!</div>}
      {posts.map((post) => (
        <PostCard
          key={post._id}
          post={post}
          user={user}
          onUpdate={updatePost}
          onLoginRequired={onLoginRequired}
        />
      ))}
      {hasMore && (
        <button className="load-more" onClick={() => loadPosts(page + 1)} disabled={loading}>
          {loading ? "Loading..." : "Load More"}
        </button>
      )}
    </main>
  );
}
