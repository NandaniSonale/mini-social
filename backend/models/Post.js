import mongoose from "mongoose";

const likeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    username: { type: String, required: true },
  },
  { _id: false }
);

const commentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    username: { type: String, required: true },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

const postSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    username: { type: String, required: true },
    text: { type: String, trim: true, maxlength: 5000, default: "" },
    image: { type: String, default: "" },
    isPromoted: { type: Boolean, default: false },
    likes: [likeSchema],
    comments: [commentSchema],
  },
  { timestamps: true }
);

postSchema.pre("validate", function validatePost() {
  if (!this.text && !this.image) {
    this.invalidate("text", "A post needs text or an image.");
  }
});

export default mongoose.model("Post", postSchema);
