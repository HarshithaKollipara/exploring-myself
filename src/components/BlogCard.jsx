import { Link } from "react-router-dom";

const formatDate = (dateString) => {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export default function BlogCard({ blog }) {
  return (
    <div className="group overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 transition duration-300 hover:-translate-y-2 hover:border-indigo-500">
      <img
        src={blog.coverImage || blog.image}
        alt={blog.title}
        className="h-56 w-full object-cover transition duration-500 group-hover:scale-105"
      />

      <div className="p-6">
        <p className="text-sm text-slate-400">
          {formatDate(blog.createdAt)} • {blog.readTime}
        </p>

        <h2 className="mt-2 text-2xl font-bold text-white">
          {blog.title}
        </h2>

        <p className="mt-3 text-slate-400">
          {blog.description}
        </p>

        <Link
          to={blog.slug ? `/blog/${blog.slug}` : "#"}
          className="mt-6 inline-block text-indigo-400 hover:text-indigo-300"
        >
          Read More →
        </Link>
      </div>
    </div>
  );
}
