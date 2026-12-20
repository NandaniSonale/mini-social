import { useState } from "react";
import { api } from "../api";

const EMOJIS = ["😀", "😂", "😍", "🥳", "👍", "🙌", "❤️", "🔥", "✨", "🎉"];

export default function PostCard({ post, user, onUpdate, onLoginRequired }) {
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const liked = post.likes?.some((like) => like.userId === user?.id);
  const likeCount = post.likes?.length || 0;
  const commentCount = post.comments?.length || 0;

  async function toggleLike() {
    if (!user) {
      onLoginRequired();
      return;
    }
    setBusy(true);
    setError("");
    try {
      const updated = await api(`/posts/${post._id}/like`, { method: "POST" });
      onUpdate(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function submitComment(event) {
    event.preventDefault();
    if (!user) {
      onLoginRequired();
      return;
    }

    if (!comment.trim()) return;

    setBusy(true);
    setError("");
    try {
      const updated = await api(`/posts/${post._id}/comment`, {
        method: "POST",
        body: JSON.stringify({ text: comment.trim() }),
      });
      onUpdate(updated);
      setComment("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function addEmoji(emoji) {
    setComment((current) => `${current}${emoji}`);
    setShowEmojiPicker(false);
  }

  return (
    <article className="post-card card">
      <header className="post-header">
        <div className="avatar">{(post.username?.[0] || "U").toUpperCase()}</div>
        <div>
          <strong>{post.username}</strong>
          <small>{new Date(post.createdAt).toLocaleString()}</small>
        </div>
        {post.isPromoted && <span className="promoted-badge">Promoted</span>}
      </header>

      {post.text && <p className="post-text">{post.text}</p>}
      {post.image && <img className="post-image" src={post.image} alt="Post" />}

      <div className="post-actions">
        <button className={liked ? "liked" : ""} onClick={toggleLike} disabled={busy}>
          {liked ? "♥" : "♡"} {likeCount} {likeCount === 1 ? "Like" : "Likes"}
        </button>
        <span>💬 {commentCount} {commentCount === 1 ? "Comment" : "Comments"}</span>
      </div>

      {post.likes?.length > 0 && (
        <details className="liked-by">
          <summary>Liked by {post.likes.length} {post.likes.length === 1 ? "person" : "people"}</summary>
          <div>{post.likes.map((like) => like.username).join(", ")}</div>
        </details>
      )}

      {post.comments?.map((item) => (
        <div className="comment" key={item._id}>
          <b>{item.username}</b>
          <span>{item.text}</span>
        </div>
      ))}

      <form className="comment-form" onSubmit={submitComment}>
        <input
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder={user ? "Write a comment..." : "Login to comment"}
          maxLength="1000"
        />
        <div className="comment-emoji-control">
          <button
            type="button"
            className="comment-emoji-button"
            onClick={() => setShowEmojiPicker((shown) => !shown)}
            aria-label="Add emoji"
            aria-expanded={showEmojiPicker}
          >
            ☺
          </button>
          {showEmojiPicker && (
            <div className="emoji-picker comment-picker" aria-label="Choose an emoji">
              {EMOJIS.map((emoji) => (
                <button type="button" key={emoji} onClick={() => addEmoji(emoji)}>
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </div>
        <button className="comment-submit" disabled={busy || !comment.trim()}>Comment</button>
      </form>
      {error && <div className="error">{error}</div>}
    </article>
  );
}
