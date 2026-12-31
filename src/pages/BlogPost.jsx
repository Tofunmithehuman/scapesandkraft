import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Clock, Play } from "lucide-react";
import Footer from "../components/Footer";
import { FramedImage } from "../components/Media";
import { videoPoster } from "../utils/media";
import Lightbox from "../components/Lightbox";
import { fetchBlogBySlug, clearCurrentBlog } from "../redux/slices/blogSlice";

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
  const dispatch = useDispatch();
  const post = useSelector((state) => state.blog.current);
  const status = useSelector((state) => state.blog.status);
  const error = useSelector((state) => state.blog.error);
  const [openIndex, setOpenIndex] = useState(null); // image shown full screen

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    dispatch(fetchBlogBySlug(slug));
    return () => dispatch(clearCurrentBlog());
  }, [slug, dispatch]);

  if (status === "loading" || status === "idle") {
    return (
      <div className="bg-[#f0f1f2] min-h-screen flex items-center justify-center">
        <p className="text-black/50 text-sm">Loading post...</p>
      </div>
    );
  }

  if (status === "failed" || !post) {
    return (
      <div className="bg-[#f0f1f2] min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-black/70">
          {error || "This post could not be found."}
        </p>
        <BackToBlog />
      </div>
    );
  }

  const readingTime = Math.max(
    1,
    Math.round(post.content.split(/\s+/).length / 200),
  );

  // Everything the full screen viewer can step through, cover first
  const slides = [
    { src: post.image, title: post.title },
    ...(post.media ?? []).map((m) => ({
      src: m.url,
      title: post.title,
      type: m.type,
    })),
  ];

  return (
    <div className="bg-[#f0f1f2] min-h-screen">
      {/* Header */}
      <header className="pt-12 pb-8">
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
      <div className="max-w-5xl mx-auto px-6">
        <motion.div
          className="overflow-hidden rounded-sm shadow-lg aspect-4/3 sm:aspect-2/1"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
        >
          <button
            type="button"
            onClick={() => setOpenIndex(0)}
            aria-label="View cover image full screen"
            className="block w-full h-full cursor-zoom-in"
          >
            <FramedImage
              src={post.image}
              alt={post.title}
              className="w-full h-full"
            />
          </button>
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
          <p className="text-black/80 leading-relaxed text-base whitespace-pre-line">
            {post.content}
          </p>
        </motion.div>

        {post.media?.length > 0 && (
          <div className="mt-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 items-start">
            {post.media.map((m, i) =>
              m.type === "video" ? (
                <button
                  key={m._id}
                  type="button"
                  onClick={() => setOpenIndex(i + 1)}
                  aria-label={`Watch video ${i + 1} full screen`}
                  className="relative block w-full cursor-pointer"
                >
                  <img
                    src={videoPoster(m.url)}
                    alt=""
                    loading="lazy"
                    className="w-full h-auto rounded-sm"
                  />
                  <span className="absolute inset-0 m-auto h-12 w-12 flex items-center justify-center rounded-full bg-[#256a48] text-white shadow-lg">
                    <Play size={22} fill="currentColor" />
                  </span>
                </button>
              ) : (
                <button
                  key={m._id}
                  type="button"
                  onClick={() => setOpenIndex(i + 1)}
                  aria-label={`View photo ${i + 1} full screen`}
                  className="block w-full cursor-zoom-in"
                >
                  <img
                    src={m.url}
                    alt={`${post.title}, photo ${i + 1}`}
                    loading="lazy"
                    className="w-full h-auto rounded-sm hover:opacity-90 transition-opacity"
                  />
                </button>
              ),
            )}
          </div>
        )}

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

      {openIndex !== null && (
        <Lightbox
          images={slides}
          index={openIndex}
          onChange={setOpenIndex}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </div>
  );
};

export default BlogPost;
