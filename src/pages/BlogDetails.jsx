import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import Navbar from "../components/Navbar";
import { getBlogBySlug } from "../services/api";

const formatDate = (dateString) => {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export default function BlogDetails() {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const data = await getBlogBySlug(slug);
        setBlog(data.data);
      } catch (err) {
        if (err.response && err.response.status === 404) {
          setNotFound(true);
        } else {
          setNotFound(true);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [slug]);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      {loading ? (
        <div className="mx-auto max-w-3xl px-6 py-20 text-center text-slate-400">
          Loading...
        </div>
      ) : notFound || !blog ? (
        <div className="mx-auto max-w-3xl px-6 py-32 text-center">
          <h1 className="text-5xl font-bold">Blog Not Found</h1>
          <p className="mt-6 text-slate-400">
            The blog you're looking for doesn't exist or isn't published yet.
          </p>
          <Link
            to="/blogs"
            className="mt-10 inline-block rounded-xl bg-indigo-500 px-8 py-4 font-semibold hover:bg-indigo-600"
          >
            Back to Blogs
          </Link>
        </div>
      ) : (
        <article className="mx-auto max-w-3xl px-6 py-16">
          {blog.coverImage && (
            <img
              src={blog.coverImage}
              alt={blog.title}
              className="mb-8 w-full rounded-2xl object-cover"
            />
          )}

          <h1 className="text-4xl font-bold">
            {blog.title}
          </h1>

          <p className="mt-4 text-sm text-slate-400">
            {formatDate(blog.createdAt)} • {blog.readTime} • By {blog.author}
          </p>

          {blog.description && (
            <p className="mt-6 text-lg text-slate-300">
              {blog.description}
            </p>
          )}

          <div className="prose prose-invert mt-10 max-w-none text-slate-300">
            <ReactMarkdown>{blog.content}</ReactMarkdown>
          </div>
        </article>
      )}
    </div>
  );
}
