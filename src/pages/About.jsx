import Navbar from "../components/Navbar";

export default function About() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <section className="mx-auto max-w-3xl px-6 py-20">
        <h1 className="mb-8 text-5xl font-bold">About</h1>

        <p className="text-lg leading-relaxed text-slate-300">
          Welcome to <span className="font-semibold text-white">Exploring Myself</span>.
          I'm a student exploring the world of Computer Science, coding, and
          Artificial Intelligence.
        </p>

        <p className="mt-6 text-lg leading-relaxed text-slate-300">
          This blog is my personal space to share the thoughts, experiences,
          ideas, and lessons I collect along my journey. From learning new
          technologies to reflecting on life as a CSE student, I write about
          the things that shape who I'm becoming.
        </p>

        <p className="mt-6 text-lg leading-relaxed text-slate-300">
          The purpose of <span className="font-semibold text-white">Exploring Myself</span>{" "}
          is simple: to document my growth, keep myself accountable, and
          hopefully inspire or help others who are on a similar path.
        </p>

        <p className="mt-6 text-lg leading-relaxed text-slate-300">
          Thanks for reading. I hope you enjoy the journey with me.
        </p>
      </section>
    </div>
  );
}
