import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  motion,
  useInView,
  useScroll,
  useTransform,
  useMotionTemplate,
  AnimatePresence,
} from "framer-motion";
import {
  Hammer,
  Cuboid,
  ChevronRight,
  MapPin,
  Phone,
  Mail,
  Volume2,
  VolumeX,
} from "lucide-react";
import Navigation from "../components/Navigation";
import Footer from "../components/Footer";
import { Video, FramedImage } from "../components/Media";
import Lightbox from "../components/Lightbox";
import mainBg from "../assets/mainbg.jpg";
import { fetchImages } from "../redux/slices/gallerySlice";
import { fetchBlogs } from "../redux/slices/blogSlice";
import { submitContact, resetContact } from "../redux/slices/contactSlice";

const BlurText = ({ text, className, isInView }) => {
  const lines = text.split("\n");
  let globalIndex = 0;

  return (
    <h1 className={className}>
      {lines.map((line, li) => (
        <span key={li} style={{ display: "block" }}>
          {line.split(" ").map((word, wi) => (
            <span
              key={wi}
              style={{ display: "inline-block", marginRight: "0.25em" }}
            >
              {word.split("").map((char, ci) => {
                const delay = globalIndex * 0.04;
                globalIndex++;
                return (
                  <motion.span
                    key={ci}
                    initial={{ opacity: 0, filter: "blur(12px)", y: 10 }}
                    animate={
                      isInView ? { opacity: 1, filter: "blur(0px)", y: 0 } : {}
                    }
                    transition={{ duration: 0.5, delay, ease: "easeOut" }}
                    style={{ display: "inline-block" }}
                  >
                    {char === " " ? "\u00A0" : char}
                  </motion.span>
                );
              })}
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
};

const GalleryItem = ({
  src,
  title,
  mediaType,
  soundOn,
  onToggleSound,
  onOpen,
}) => (
  <div className="relative overflow-hidden rounded-sm group h-full">
    {mediaType === "video" ? (
      <>
        <Video
          url={src}
          autoPlay
          loop
          muted={!soundOn}
          aria-label={title}
          className="w-full h-full object-contain bg-black"
        />
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Watch ${title} full screen`}
          className="absolute inset-0 w-full h-full cursor-zoom-in"
        />
        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundOn ? `Mute ${title}` : `Unmute ${title}`}
          className="absolute top-4 right-4 z-10 bg-black/60 text-white p-2 rounded-full"
        >
          {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
      </>
    ) : (
      <button
        type="button"
        onClick={onOpen}
        aria-label={`View ${title} full screen`}
        className="block w-full h-full cursor-zoom-in"
      >
        <FramedImage
          src={src}
          alt={title}
          className="w-full h-full"
          imgClassName="transition-transform duration-500 group-hover:scale-105"
        />
      </button>
    )}
    <div className="absolute inset-0 bg-linear-to-t from-black/80 from-5% via-black/20 via-40% to-transparent pointer-events-none" />
    <h1 className="absolute bottom-4 left-4 text-white text-xl font-semibold pointer-events-none">
      {title}
    </h1>
  </div>
);

// 1 item per slide on mobile, 2 x 2 on tablets, 3 x 2 on desktop
const getPageSize = () => {
  if (window.innerWidth >= 1024) return 6;
  if (window.innerWidth >= 640) return 4;
  return 1;
};

const usePageSize = () => {
  const [pageSize, setPageSize] = useState(getPageSize);

  useEffect(() => {
    const check = () => setPageSize(getPageSize());
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  return pageSize;
};

const GalleryCarousel = ({ images, interval = 6000 }) => {
  const pageSize = usePageSize();
  const pageCount = Math.max(1, Math.ceil(images.length / pageSize));
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [soundId, setSoundId] = useState(null); // video playing with sound
  const [openIndex, setOpenIndex] = useState(null); // image shown full screen
  const isOpen = openIndex !== null;


  useEffect(() => {
    setPage((p) => Math.min(p, pageCount - 1));
  }, [pageCount]);

  useEffect(() => {
    if (pageCount <= 1 || isPaused || soundId || isOpen) return;
    const timer = setInterval(() => {
      setDirection(1);
      setPage((p) => (p + 1) % pageCount);
    }, interval);
    return () => clearInterval(timer);
  }, [pageCount, isPaused, soundId, isOpen, interval]);

  const goTo = (newPage, dir) => {
    setDirection(dir);
    setSoundId(null);
    setPage((newPage + pageCount) % pageCount);
  };

  const currentImages = images.slice(
    page * pageSize,
    page * pageSize + pageSize,
  );

  const variants = {
    enter: (dir) => ({ opacity: 0, x: dir > 0 ? 40 : -40 }),
    center: { opacity: 1, x: 0 },
    exit: (dir) => ({ opacity: 0, x: dir > 0 ? -40 : 40 }),
  };

  if (images.length === 0) {
    return (
      <p className="text-black/50 text-sm">
        Nothing in the gallery yet - add images or videos from the admin dashboard.
      </p>
    );
  }

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="overflow-hidden">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={page}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {currentImages.map((img) => (
              <div key={img._id} className="aspect-4/3">
                <GalleryItem
                  src={img.imageUrl}
                  title={img.title}
                  mediaType={img.mediaType}
                  onOpen={() => {
                    setSoundId(null); // don't play the sound twice
                    setOpenIndex(images.findIndex((p) => p._id === img._id));
                  }}
                  soundOn={soundId === img._id}
                  onToggleSound={() =>
                    setSoundId((id) => (id === img._id ? null : img._id))
                  }
                />
              </div>
            ))}
            {/* Empty slots keep the last slide as tall as the others */}
            {pageCount > 1 &&
              Array.from({ length: pageSize - currentImages.length }).map(
                (_, i) => <div key={`empty-${i}`} className="aspect-4/3" />,
              )}
          </motion.div>
        </AnimatePresence>
      </div>

      {pageCount > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
          {Array.from({ length: pageCount }).map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i, i > page ? 1 : -1)}
              className={`h-2 rounded-full transition-all ${
                i === page ? "bg-[#256a48] w-6" : "bg-black/20 w-2"
              }`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      )}

      {isOpen && (
        <Lightbox
          images={images.map((p) => ({
            src: p.imageUrl,
            title: p.title,
            type: p.mediaType,
          }))}
          index={openIndex}
          onChange={setOpenIndex}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </div>
  );
};

const BlogCard = ({ slug, image, category, title, excerpt, date }) => (
  <motion.article
    className="flex-1 shadow-sm rounded-sm overflow-hidden bg-white group"
    variants={{
      hidden: { opacity: 0, y: 30 },
      visible: { opacity: 1, y: 0 },
    }}
    transition={{ duration: 0.6, ease: "easeOut" }}
  >
    <Link to={`/blog/${slug}`} className="block">
      <div className="relative overflow-hidden aspect-16/10">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute top-4 left-4 bg-[#256a48] text-white text-xs font-semibold px-3 py-1 rounded-sm">
          {category}
        </span>
      </div>

      <div className="p-5">
        <p className="text-xs text-black/50 mb-2">{date}</p>
        <h3 className="text-lg font-semibold text-black/90 leading-snug">
          {title}
        </h3>
        <p className="mt-2 text-sm text-black/70 line-clamp-3">{excerpt}</p>

        <span className="mt-4 text-sm font-semibold text-[#256a48] flex items-center gap-1 group-hover:gap-2 transition-all">
          Read more <ChevronRight size={16} />
        </span>
      </div>
    </Link>
  </motion.article>
);

const HERO_TEXT = "Building Legacies,\nOne Structure at a Time.";

const heroCharCount = HERO_TEXT.replace(/\n/g, "").length;
const textAnimDuration = heroCharCount * 0.04 + 0.5;

const Home = () => {
  const mainRef = useRef(null);
  const heroRef = useRef(null);
  const isInView = useInView(heroRef, { once: true, margin: "-60px" });

  const { scrollYProgress } = useScroll({
    target: mainRef,
    offset: ["start start", "end start"],
  });

  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.2]);

  const contentBlurPx = useTransform(scrollYProgress, [0, 1], [0, 10]);
  const contentBlur = useMotionTemplate`blur(${contentBlurPx}px)`;
  const contentOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.3]);

  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const galleryImages = useSelector((state) => state.gallery.items);
  const blogPosts = useSelector((state) => state.blog.items);
  const contactStatus = useSelector((state) => state.contact.status);
  const contactSuccessMessage = useSelector(
    (state) => state.contact.successMessage,
  );
  const contactErrorMessage = useSelector((state) => state.contact.error);

  useEffect(() => {
    dispatch(fetchImages());
    dispatch(fetchBlogs());
  }, [dispatch]);

  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    message: "",
  });

  const handleContactChange = (e) => {
    const { name, value } = e.target;
    setContactForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(submitContact(contactForm));
    if (submitContact.fulfilled.match(result)) {
      setContactForm({ name: "", email: "", message: "" });
    }
  };

  useEffect(() => {
    if (contactStatus === "succeeded") {
      const timer = setTimeout(() => dispatch(resetContact()), 6000);
      return () => clearTimeout(timer);
    }
  }, [contactStatus, dispatch]);

  useEffect(() => {
    if (!location.hash) return;

    const el = document.querySelector(location.hash);
    if (el) {
      requestAnimationFrame(() => {
        el.scrollIntoView({ behavior: "smooth" });
      });
    }

    navigate(location.pathname + location.search, { replace: true });
  }, [location.hash]);

  return (
    <div>
      <main ref={mainRef} className="relative min-h-screen overflow-hidden">
        <motion.div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${mainBg})`, scale: bgScale }}
        />

        {/* Dark overlay */}
        <div className="absolute inset-0 bg-black/10 pointer-events-none z-10" />
        <div className="absolute inset-0 pointer-events-none z-10 bg-linear-to-b from-transparent from-10% to-black" />

        <div className="relative z-10">
          <Navigation />

          <motion.div
            className="p-6"
            style={{ filter: contentBlur, opacity: contentOpacity }}
          >
            <div
              ref={heroRef}
              className="max-w-6xl mx-auto mt-10 mb-20 md:mt-50"
            >
              <BlurText
                text={HERO_TEXT}
                isInView={isInView}
                className="text-white font-bold text-6xl md:text-7xl md:leading-18 mt-2"
              />

              <motion.p
                className="text-white/80 text-lg max-w-xl mt-2"
                initial={{ opacity: 0, y: 20 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{
                  duration: 0.6,
                  delay: textAnimDuration,
                  ease: "easeOut",
                }}
              >
                From concept to concrete, Scapes & Kraft Concept Ltd delivers
                real estate construction and development you can trust.
              </motion.p>

              <motion.div
                className="mt-5"
                initial={{ opacity: 0, y: 20 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{
                  duration: 0.6,
                  delay: textAnimDuration + 0.15,
                  ease: "easeOut",
                }}
              >
                <Link
                  to="/#gallery"
                  className="bg-[#256a48] text-white text-lg font-semibold px-12 py-3 rounded-sm shadow-xl flex justify-center md:block md:w-fit"
                >
                  Explore
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </main>

      <div className="bg-[#f0f1f2]">
        <div className="max-w-6xl mx-auto p-6">
          {/* About Us */}
          <section id="about" className="my-20 scroll-mt-24">
            <div className="flex flex-col md:flex-row justify-between items-start mb-6 ">
              <motion.div
                className="flex items-center gap-2 mb-6 md:w-1/3"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              >
                <div className="h-3 w-3 rounded-full bg-[#256a48]" />
                <h1 className="text-4xl">About Us</h1>
              </motion.div>
              <div className="md:w-2/3">
                <motion.h1
                  className=" text-2xl md:text-3xl inter text-black/80"
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.7, ease: "easeOut", delay: 0.1 }}
                >
                  <span className="text-[#256a48]">
                    Scapes & Kraft Concept Ltd
                  </span>{" "}
                  is a real estate construction and development company
                  dedicated to building lasting legacies through quality
                  craftsmanship. From concept to concrete, we deliver reliable,
                  well engineered structures. Combining thoughtful design with
                  hands on expertise to bring every project to life.
                </motion.h1>

                <motion.div
                  className="flex flex-col sm:flex-row items-stretch justify-between gap-8 mt-12"
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-100px" }}
                  variants={{
                    hidden: {},
                    visible: {
                      transition: { staggerChildren: 0.15, delayChildren: 0.2 },
                    },
                  }}
                >
                  <motion.div
                    className="flex-1 shadow-sm rounded-sm p-4"
                    variants={{
                      hidden: { opacity: 0, y: 30 },
                      visible: { opacity: 1, y: 0 },
                    }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                  >
                    <div className="bg-green-400/60 p-2 rounded-sm w-fit">
                      <Hammer />
                    </div>
                    <h3 className="mt-2 text-lg">Quality Craftsmanship</h3>
                    <p className="mt-2 text-sm text-black/80">
                      Every project we undertake is built on a foundation of
                      precision and care. From the first blueprint to the final
                      finish, our team combines skilled hands on expertise with
                      modern construction standards to deliver structures that
                      are as durable as they are beautiful.
                    </p>
                  </motion.div>

                  <motion.div
                    className="flex-1 shadow-sm rounded-sm p-4"
                    variants={{
                      hidden: { opacity: 0, y: 30 },
                      visible: { opacity: 1, y: 0 },
                    }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                  >
                    <div className="bg-green-400/60 p-2 rounded-sm w-fit">
                      <Cuboid />
                    </div>
                    <h3 className="mt-2 text-lg">End to End Development</h3>
                    <p className="mt-2 text-sm text-black/80">
                      We handle every stage of the journey from concept and
                      planning to construction and delivery. This end to end
                      approach means fewer handoffs, tighter coordination, and a
                      seamless process that gets your project done right on
                      time.
                    </p>
                  </motion.div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* Gallery */}
          <section id="gallery" className="mt-20 md:mt-40 mb-20 scroll-mt-24">
            <motion.div
              className="flex items-center gap-2 mb-10 md:w-1/3"
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              <div className="h-3 w-3 rounded-full bg-[#256a48]" />
              <h1 className="text-4xl">Gallery</h1>
            </motion.div>

            <GalleryCarousel images={galleryImages} />
          </section>

          {/* Blog */}
          <section id="blog" className="mt-20 md:mt-40 mb-20 scroll-mt-24">
            <motion.div
              className="flex items-center gap-2 mb-4 md:w-1/3"
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              <div className="h-3 w-3 rounded-full bg-[#256a48]" />
              <h1 className="text-4xl">Blog</h1>
            </motion.div>

            <motion.p
              className="text-black/60 max-w-xl mb-10"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
            >
              Stories, insights, and updates from the sites we build and the
              team behind them.
            </motion.p>

            {blogPosts.length === 0 ? (
              <p className="text-black/50 text-sm">
                No blog posts yet - add some from the admin dashboard.
              </p>
            ) : (
              <motion.div
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-100px" }}
                variants={{
                  hidden: {},
                  visible: {
                    transition: { staggerChildren: 0.15, delayChildren: 0.2 },
                  },
                }}
              >
                {blogPosts.map((post) => (
                  <BlogCard key={post.slug} {...post} />
                ))}
              </motion.div>
            )}
          </section>

          {/* Contact */}
          <section id="contact" className="mt-20 md:mt-40 mb-20 scroll-mt-24">
            <motion.div
              className="flex items-center gap-2 mb-4 md:w-1/3"
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              <div className="h-3 w-3 rounded-full bg-[#256a48]" />
              <h1 className="text-4xl">Contact</h1>
            </motion.div>

            <motion.p
              className="text-black/60 max-w-xl mb-10"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
            >
              Have a project in mind? Reach out and let&apos;s build something
              lasting together.
            </motion.p>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
              <motion.div
                className="flex-1 flex flex-col gap-6"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              >
                <div className="flex items-center gap-3">
                  <div className="bg-green-400/60 p-2 rounded-sm w-fit">
                    <MapPin size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg">Our Office</h3>
                    <p className="mt-1 text-sm text-black/70">
                      Block B37, Rd 2, Ikota Shopping Complex, Lagos
                    </p>
                  </div>
                </div>

                <a
                  href="tel:+2348113636940"
                  className="flex items-center gap-3 group"
                >
                  <div className="bg-green-400/60 p-2 rounded-sm w-fit">
                    <Phone size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg">Call Us</h3>
                    <p className="mt-1 text-sm text-black/70 group-hover:text-[#256a48] transition-colors">
                      +234 811 363 6940
                    </p>
                  </div>
                </a>

                <a
                  href="mailto:scapesnkraft@gmail.com"
                  className="flex items-center gap-3 group"
                >
                  <div className="bg-green-400/60 p-2 rounded-sm w-fit">
                    <Mail size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg">Email Us</h3>
                    <p className="mt-1 text-sm text-black/70 group-hover:text-[#256a48] transition-colors">
                      scapesnkraft@gmail.com
                    </p>
                  </div>
                </a>
              </motion.div>

              <motion.form
                onSubmit={handleContactSubmit}
                className="flex-2 shadow-sm rounded-sm bg-white p-6 flex flex-col gap-4"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
              >
                <div className="flex flex-col sm:flex-row gap-4">
                  <input
                    type="text"
                    name="name"
                    placeholder="Your name"
                    value={contactForm.name}
                    onChange={handleContactChange}
                    required
                    className="flex-1 border border-black/10 rounded-sm px-4 py-3 text-base md:text-sm outline-none focus:border-[#256a48] transition-colors"
                  />
                  <input
                    type="email"
                    name="email"
                    placeholder="Your email"
                    value={contactForm.email}
                    onChange={handleContactChange}
                    required
                    className="flex-1 border border-black/10 rounded-sm px-4 py-3 text-base md:text-sm outline-none focus:border-[#256a48] transition-colors"
                  />
                </div>

                <textarea
                  name="message"
                  placeholder="Tell us about your project"
                  value={contactForm.message}
                  onChange={handleContactChange}
                  required
                  rows={5}
                  className="border border-black/10 rounded-sm px-4 py-3 text-base md:text-sm outline-none focus:border-[#256a48] transition-colors resize-none"
                />

                <button
                  type="submit"
                  disabled={contactStatus === "loading"}
                  className="bg-[#256a48] text-white text-sm font-semibold px-8 py-3 rounded-sm shadow-md md:w-fit disabled:opacity-60"
                >
                  {contactStatus === "loading" ? "Sending..." : "Send Message"}
                </button>

                {contactStatus === "succeeded" && (
                  <p className="text-sm text-[#256a48]">
                    {contactSuccessMessage}
                  </p>
                )}
                {contactStatus === "failed" && (
                  <p className="text-sm text-red-600">{contactErrorMessage}</p>
                )}
              </motion.form>
            </div>
          </section>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Home;