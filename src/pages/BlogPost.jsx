import { useParams, Link, Navigate } from "react-router-dom";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import Footer from "../components/Footer";
import { blogPosts } from "../data/blogPosts";

const BackToBlog = ({ className = "" }) => (
  <Link
    to="/#blog"
    className={`inline-flex items-center gap-2 text-sm font-semibold text-[#256a48] hover:gap-3 transition-all ${className}`}
  >
    <ArrowLeft size={16} /> Back to blog
  </Link>
);

const BlogPost = () => {
  const { slug } = useParams();
  const post = blogPosts.find((p) => p.slug === slug);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [slug]);

  if (!post) return <Navigate to="/#blog" replace />;

  const readingTime = Math.max(
    1,
    Math.round(post.content.split(/\s+/).length / 200),
  );

  return (
    <div className="bg-[#f0f1f2] min-h-screen">
      {/* Header */}
      <header className="pt-12 pb-16">
        <div className="max-w-5xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <BackToBlog />
          </motion.div>

          <motion.div
            className="mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
          >
            <span className="bg-[#256a48] text-white text-xs font-semibold px-3 py-1 rounded-sm tracking-wide">
              {post.category}
            </span>

            <h1 className="text-3xl md:text-4xl font-bold mt-5 text-black/90 leading-tight">
              {post.title}
            </h1>

            <div className="flex items-center gap-5 mt-5 text-sm text-black/50">
              <span className="flex items-center gap-1.5">
                <Calendar size={14} /> {post.date}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock size={14} /> {readingTime} min read
              </span>
            </div>
          </motion.div>
        </div>
      </header>

      {/* Hero image */}
      <div>
        <motion.div
          className="relative overflow-hidden max-w-5xl mx-auto md:rounded-sm md:mt-12 shadow-lg"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
        >
          <img
            src={post.image}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </motion.div>
      </div>

      {/* Body */}
      <main className="max-w-5xl mx-auto px-6 py-12">
        <motion.div
          className="space-y-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut", delay: 0.3 }}
        >
          <p className="text-black/80 leading-relaxed text-base">
            {post.content}
          </p>
        </motion.div>

        <motion.div
          className="mt-16 pt-8 border-t border-black/10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut", delay: 0.4 }}
        >
          <BackToBlog />
        </motion.div>
      </main>

      <Footer />
    </div>
  );
};

export default BlogPost;