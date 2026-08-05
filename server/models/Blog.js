import mongoose from "mongoose";

/**
 * Helper to convert a title into a URL-safe slug.
 * Example: "Building My First React Project" -> "building-my-first-react-project"
 */
const slugify = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "") // remove special characters
    .replace(/\s+/g, "-") // spaces to hyphens
    .replace(/-+/g, "-"); // collapse duplicate hyphens

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [200, "Title cannot exceed 200 characters"],
    },
    slug: {
      type: String,
      unique: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: [300, "Description cannot exceed 300 characters"],
    },
    content: {
      type: String,
      required: [true, "Content is required"],
    },
    coverImage: {
      type: String,
      default: "",
    },
    readTime: {
      type: String,
      default: "5 min read",
    },
    author: {
      type: String,
      default: "Exploring Myself",
    },
    published: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Auto-generate a unique slug from the title before saving.
// Uses the promise-returning pattern (no `next` callback),
// which is compatible with Mongoose 9.
blogSchema.pre("validate", function () {
  if (!this.title) return;

  const baseSlug = slugify(this.title);

  // If slug is empty or was not explicitly set, generate from title
  if (!this.slug || this.slug === baseSlug) {
    this.slug = baseSlug;
  }

  // Ensure uniqueness by appending a number if the slug already exists
  return mongoose
    .model("Blog")
    .findOne({ slug: this.slug, _id: { $ne: this._id } })
    .then((existing) => {
      if (existing) {
        // Append a short unique suffix to avoid collisions
        this.slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
      }
    });
});

const Blog = mongoose.model("Blog", blogSchema);

export default Blog;
