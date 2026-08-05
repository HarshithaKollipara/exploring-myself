import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { getBlogs, deleteBlog } from "../services/api";
import { useAuth } from "../context/AuthContext";

const formatDate = (dateString) => {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export default function Admin() {
  const { currentUser } = useAuth();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const fetchBlogs = async () => {
    try {
      const data = await getBlogs();
      setBlogs(data.data || []);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load blogs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const handleDelete = async (blog) => {
    if (!window.confirm(`Delete "${blog.title}"? This cannot be undone.`)) {
      return;
    }

    try {
      await deleteBlog(blog._id);
      // Refresh the list automatically after delete
      await fetchBlogs();
    } catch (err) {
      alert(err.message || "Failed to delete blog");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <section className="mx-auto max-w-5xl px-6 py-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold">Admin Dashboard</h1>
            <p className="mt-2 text-slate-400">
              Welcome{currentUser?.email ? `, ${currentUser.email}` : ""}. Manage your blog posts here.
            </p>
          </div>

          <Link
            to="/admin/create"
            className="rounded-xl bg-indigo-500 px-6 py-3 font-semibold hover:bg-indigo-600"
          >
            + Create New Blog
          </Link>
        </div>

        <div className="mt-12">
          <h2 className="mb-6 text-2xl font-semibold">All Blogs</h2>

          {loading ? (
            <p className="text-slate-400">Loading...</p>
          ) : error ? (
            <p className="text-red-400">{error}</p>
          ) : blogs.length === 0 ? (
            <p className="text-slate-400">No blogs published yet.</p>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-800">
              {blogs.map((blog, index) => (
                <div
                  key={blog._id || blog.slug}
                  className={`flex flex-wrap items-center justify-between gap-4 bg-slate-900 p-5 ${
                    index !== blogs.length - 1 ? "border-b border-slate-800" : ""
                  }`}
                >
                  <div className="min-w-0">
                    <h3 className="truncate text-lg font-semibold">
                      {blog.title}
                    </h3>
                    <p className="text-sm text-slate-400">
                      {formatDate(blog.createdAt)} • {blog.readTime}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <Link
                      to={`/admin/edit/${blog._id}`}
                      className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold hover:bg-indigo-600"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(blog)}
                      className="rounded-lg bg-red-500/90 px-4 py-2 text-sm font-semibold hover:bg-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
