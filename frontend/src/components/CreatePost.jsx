import { useState } from "react";
import { api } from "../api";

const MAX_IMAGE_SIZE = 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export default function CreatePost({ user, onPostCreated }) {
  const [text, setText] = useState("");
  const [image, setImage] = useState("");
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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
        body: JSON.stringify({ text: text.trim(), image }),
      });
      onPostCreated(post);
      setText("");
      setImage("");
      setPreview("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="composer card">
      <div className="avatar">{(user.username?.[0] || "U").toUpperCase()}</div>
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
          <label className="upload-button">
            Add image
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={selectImage} />
          </label>
          <button className="primary" disabled={loading || (!text.trim() && !image)}>
            {loading ? "Publishing..." : "Publish"}
          </button>
        </div>
        {error && <div className="error">{error}</div>}
      </form>
    </section>
  );
}
