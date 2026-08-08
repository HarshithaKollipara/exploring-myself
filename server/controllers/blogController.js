import Blog from "../models/Blog.js";

const isProduction = () => process.env.NODE_ENV === "production";

/**
 * Returns a safe error message — generic in production, detailed in dev.
 */
const safeError = (error) => {
  if (isProduction()) {
    return "Something went wrong on the server.";
  }
  return error.message;
};

/**
 * GET /api/blogs
 * Returns a list of all published blogs, newest first.
 */
export const getBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({ published: true }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: blogs.length, data: blogs });
  } catch (error) {
    console.error(`[BLOG] getBlogs failed: ${error.message}`);
    res.status(500).json({ success: false, message: safeError(error) });
  }
};

/**
 * GET /api/blogs/:slug
 * Returns a single published blog by its slug.
 */
export const getBlogBySlug = async (req, res) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug, published: true });

    if (!blog) {
      return res
        .status(404)
        .json({ success: false, message: "Blog not found" });
    }

    res.status(200).json({ success: true, data: blog });
  } catch (error) {
    console.error(`[BLOG] getBlogBySlug failed: ${error.message}`);
    res.status(500).json({ success: false, message: safeError(error) });
  }
};

/**
 * POST /api/blogs
 * Creates a new blog. (Admin only)
 */
export const createBlog = async (req, res) => {
  try {
    const blog = await Blog.create(req.body);
    res.status(201).json({ success: true, data: blog });
  } catch (error) {
    console.error(`[BLOG] createBlog failed: ${error.message}`);
    res.status(400).json({ success: false, message: safeError(error) });
  }
};

/**
 * PUT /api/blogs/:id
 * Updates an existing blog by its MongoDB _id. (Admin only)
 */
export const updateBlog = async (req, res) => {
  try {
    const blog = await Blog.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!blog) {
      return res
        .status(404)
        .json({ success: false, message: "Blog not found" });
    }

    res.status(200).json({ success: true, data: blog });
  } catch (error) {
    console.error(`[BLOG] updateBlog failed: ${error.message}`);
    res.status(400).json({ success: false, message: safeError(error) });
  }
};

/**
 * DELETE /api/blogs/:id
 * Deletes a blog by its MongoDB _id. (Admin only)
 */
export const deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);

    if (!blog) {
      return res
        .status(404)
        .json({ success: false, message: "Blog not found" });
    }

    res.status(200).json({ success: true, message: "Blog deleted" });
  } catch (error) {
    console.error(`[BLOG] deleteBlog failed: ${error.message}`);
    res.status(500).json({ success: false, message: safeError(error) });
  }
};
