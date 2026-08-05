import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import FeaturedBlog from "../components/FeaturedBlog";
import BlogCard from "../components/BlogCard";
import { getBlogs } from "../services/api";

export default function Home() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const data = await getBlogs();
        setBlogs(data.data || []);
      } catch (err) {
        setError(err.message || "Failed to load blogs");
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  const featuredBlog = blogs.length > 0 ? blogs[0] : null;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <section className="mx-auto max-w-5xl px-6 py-28 text-center">
        <h1 className="text-7xl font-black">
          Exploring Myself
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-xl text-slate-400">
          Thoughts, experiences, ideas and lessons
          collected throughout my journey.
        </p>

        <button className="mt-10 rounded-xl bg-indigo-500 px-8 py-4 font-semibold hover:bg-indigo-600">
          Explore Blogs
        </button>
      </section>

      {loading ? (
        <div className="mx-auto mt-20 max-w-7xl px-6 text-center text-slate-400">
          Loading...
        </div>
      ) : error ? (
        <div className="mx-auto mt-20 max-w-7xl px-6 text-center text-red-400">
          {error}
        </div>
      ) : (
        <>
          <FeaturedBlog blog={featuredBlog} />

          <section className="mx-auto mt-24 max-w-7xl px-6">
            <h2 className="mb-10 text-4xl font-bold">
              Latest Articles
            </h2>

            {blogs.length === 0 ? (
              <p className="text-slate-400">
                No blogs have been published yet.
              </p>
            ) : (
              <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                {blogs.map((blog) => (
                  <BlogCard key={blog._id || blog.slug} blog={blog} />
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <div className="h-20" />
    </div>
  );
}
