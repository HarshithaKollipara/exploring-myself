import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { getBlogs, createBlog, updateBlog } from "../services/api";

const emptyForm = {
  title: "",
  description: "",
  coverImage: "",
  readTime: "5 min read",
  content: "",
};

export default function AdminBlogForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // In edit mode, load the existing blog (find by _id) to prefill the form.
  useEffect(() => {
    if (!isEdit) return;

    const loadBlog = async () => {
      try {
        const data = await getBlogs();
        const allBlogs = data.data || [];
        const blog = allBlogs.find((b) => b._id === id);

        if (!blog) {
          setError("Blog not found.");
          setLoading(false);
          return;
        }

        setForm({
          title: blog.title || "",
          description: blog.description || "",
          coverImage: blog.coverImage || "",
          readTime: blog.readTime || "",
          content: blog.content || "",
        });
        setError("");
      } catch (err) {
        setError(err.message || "Failed to load blog");
      } finally {
        setLoading(false);
      }
    };

    loadBlog();
  }, [id, isEdit]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      if (isEdit) {
        await updateBlog(id, form);
      } else {
        await createBlog(form);
      }
      // Redirect to the admin dashboard and refresh the list
      navigate("/admin");
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to save blog");
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none";

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <section className="mx-auto max-w-2xl px-6 py-16">
        <Link to="/admin" className="text-indigo-400 hover:text-indigo-300">
          ← Back to Dashboard
        </Link>

        <h1 className="mt-4 text-4xl font-bold">
          {isEdit ? "Edit Blog" : "Create New Blog"}
        </h1>

        {loading ? (
          <p className="mt-8 text-slate-400">Loading...</p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-10 space-y-6">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Title
              </label>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                placeholder="Blog title"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Short Description
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                required
                rows="2"
                placeholder="A short summary of the blog"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Cover Image URL
              </label>
              <input
                type="url"
                name="coverImage"
                value={form.coverImage}
                onChange={handleChange}
                placeholder="https://..."
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Read Time
              </label>
              <input
                type="text"
                name="readTime"
                value={form.readTime}
                onChange={handleChange}
                placeholder="e.g. 5 min read"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Content (Markdown supported)
              </label>
              <textarea
                name="content"
                value={form.content}
                onChange={handleChange}
                required
                rows="12"
                placeholder="Write your blog content here..."
                className={inputClass}
              />
            </div>

            {error && (
              <p className="text-red-400" role="alert">
                {error}
              </p>
            )}

            <div className="flex items-center gap-4">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-indigo-500 px-8 py-3 font-semibold hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Saving..." : isEdit ? "Update Blog" : "Publish"}
              </button>

              <Link
                to="/admin"
                className="rounded-xl border border-slate-700 px-6 py-3 font-semibold text-slate-300 hover:bg-slate-900"
              >
                Cancel
              </Link>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
