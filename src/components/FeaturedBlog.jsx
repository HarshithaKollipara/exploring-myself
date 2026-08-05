import { Link } from "react-router-dom";

const formatDate = (dateString) => {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export default function FeaturedBlog({ blog }) {
  if (!blog) {
    return (
      <section className="mx-auto mt-20 max-w-7xl px-6">
        <p className="mb-4 text-indigo-400">Featured Blog</p>

        <div className="overflow-hidden rounded-3xl bg-slate-900 border border-slate-800 p-12 text-center">
          <p className="text-xl text-slate-400">
            No featured blog yet.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto mt-20 max-w-7xl px-6">
      <p className="mb-4 text-indigo-400">Featured Blog</p>

      <div className="overflow-hidden rounded-3xl bg-slate-900 border border-slate-800 md:flex">

        <img
          src={blog.coverImage}
          alt={blog.title}
          className="h-96 w-full object-cover md:w-1/2"
        />

        <div className="flex flex-col justify-center p-10">

          <h2 className="text-4xl font-bold">
            {blog.title}
          </h2>

          <p className="mt-3 text-sm text-slate-400">
            {formatDate(blog.createdAt)} • {blog.readTime} • By {blog.author}
          </p>

          <p className="mt-6 text-slate-400">
            {blog.description}
          </p>

          <Link
            to={`/blog/${blog.slug}`}
            className="mt-8 w-fit rounded-xl bg-indigo-500 px-6 py-3 font-semibold hover:bg-indigo-600"
          >
            Read Blog
          </Link>

        </div>

      </div>
    </section>
  );
}
