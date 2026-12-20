import { useState } from "react";
import { api } from "../api";

const MAX_IMAGE_SIZE = 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const EMOJIS = ["😀", "😂", "😍", "🥳", "👍", "🙌", "❤️", "🔥", "✨", "🎉"];

export default function CreatePost({ user, onPostCreated }) {
  const [text, setText] = useState("");
  const [image, setImage] = useState("");
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isPromoted, setIsPromoted] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  function selectImage(event) {
    const file = event.target.files[0];
    setError("");
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) {
      setError("Please choose a JPG, PNG, WebP or GIF image.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setError("Image must be 1 MB or smaller.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImage(reader.result);
      setPreview(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function removeImage() {
    setImage("");
    setPreview("");
    setError("");
  }

  function addEmoji(emoji) {
    setText((current) => `${current}${emoji}`);
    setShowEmojiPicker(false);
  }

  async function publish(event) {
    event.preventDefault();
    setError("");
    if (!text.trim() && !image) {
      setError("Add text or an image before publishing.");
      return;
    }

    setLoading(true);
    try {
      const post = await api("/posts", {
        method: "POST",
        body: JSON.stringify({ text: text.trim(), image, isPromoted }),
      });
      onPostCreated(post);
      setText("");
      setImage("");
      setPreview("");
      setIsPromoted(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="composer card">
      <div className="avatar" aria-label={`${user.username}'s profile`}>
        {(user.username?.[0] || "U").toUpperCase()}
      </div>
      <form onSubmit={publish}>
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="What's on your mind?"
          maxLength="5000"
        />
        {preview && (
          <div className="image-preview-wrap">
            <img className="image-preview" src={preview} alt="Selected preview" />
            <button type="button" className="remove-image" onClick={removeImage}>
              Remove image
            </button>
          </div>
        )}
        <div className="composer-footer">
          <div className="composer-tools">
            <label className="tool-button" title="Attach an image">
              <span aria-hidden="true">▧</span>
              <span className="tool-label">Image</span>
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={selectImage} />
            </label>
            <div className="emoji-control">
              <button
                type="button"
                className="tool-button"
                onClick={() => setShowEmojiPicker((shown) => !shown)}
                aria-expanded={showEmojiPicker}
              >
                <span aria-hidden="true">☺</span>
                <span className="tool-label">Emoji</span>
              </button>
              {showEmojiPicker && (
                <div className="emoji-picker" aria-label="Choose an emoji">
                  {EMOJIS.map((emoji) => (
                    <button type="button" key={emoji} onClick={() => addEmoji(emoji)}>
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              type="button"
              className={`tool-button promote-button ${isPromoted ? "active" : ""}`}
              onClick={() => setIsPromoted((promoted) => !promoted)}
              aria-pressed={isPromoted}
            >
              <span aria-hidden="true">📣</span>
              <span className="tool-label">{isPromoted ? "Promoted" : "Promote"}</span>
            </button>
          </div>
          <button className="primary post-button" disabled={loading || (!text.trim() && !image)}>
            {loading ? "Posting..." : "Post"}
          </button>
        </div>
        {error && <div className="error">{error}</div>}
      </form>
    </section>
  );
}
