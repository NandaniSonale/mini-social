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
  const [activeTab, setActiveTab] = useState("all");

  async function loadPosts(nextPage = 1, tab = activeTab) {
    setLoading(true);
    setError("");
    try {
      const promotedQuery = tab === "promotions" ? "&promoted=true" : "";
      const data = await api(`/posts?page=${nextPage}&limit=${PAGE_SIZE}${promotedQuery}`);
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
    loadPosts(1, activeTab);
  }, []);

  function selectTab(tab) {
    if (tab === activeTab) return;
    setActiveTab(tab);
    setPosts([]);
    setPage(1);
    setHasMore(false);
    loadPosts(1, tab);
  }

  function updatePost(updated) {
    setPosts((current) => current.map((post) => post._id === updated._id ? updated : post));
  }

  function addPost(post) {
    setPosts((current) => {
      if (activeTab === "promotions" && !post.isPromoted) return current;
      return [post, ...current.filter((item) => item._id !== post._id)];
    });
  }

  return (
    <main className="feed">
      {user && <CreatePost user={user} onPostCreated={addPost} />}
      <div className="feed-tabs" role="tablist" aria-label="Social feed filters">
        <button
          role="tab"
          aria-selected={activeTab === "all"}
          className={activeTab === "all" ? "active" : ""}
          onClick={() => selectTab("all")}
        >
          All Posts
        </button>
        <button
          role="tab"
          aria-selected={activeTab === "promotions"}
          className={activeTab === "promotions" ? "active" : ""}
          onClick={() => selectTab("promotions")}
        >
          Promotions
        </button>
      </div>
      {error && <div className="error">{error}</div>}
      {loading && posts.length === 0 && <div className="status">Loading posts...</div>}
      {!loading && posts.length === 0 && (
        <div className="status">
          {activeTab === "promotions" ? "No promoted posts yet." : "No posts yet. Be the first to share!"}
        </div>
      )}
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
        <button className="load-more" onClick={() => loadPosts(page + 1, activeTab)} disabled={loading}>
          {loading ? "Loading..." : "Load More"}
        </button>
      )}
    </main>
  );
}
