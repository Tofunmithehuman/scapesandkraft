import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import Logo from "../assets/logo.png";

const NAV_LINKS = [
  { label: "About Us", to: "/#about" },
  { label: "Gallery", to: "/#gallery" },
  { label: "Blog", to: "/#blog" },
  { label: "Contact", to: "/#contact" },
];

const sidebarVariants = {
  open: (height = 1000) => ({
    clipPath: `circle(${height * 2 + 200}px at calc(100% - 40px) 40px)`,
    transition: { type: "spring", stiffness: 20, restDelta: 2 },
  }),
  closed: {
    clipPath: "circle(0px at calc(100% - 40px) 40px)",
    transition: { delay: 0.15, type: "spring", stiffness: 400, damping: 40 },
  },
};

const navVariants = {
  open: { transition: { staggerChildren: 0.07, delayChildren: 0.2 } },
  closed: { transition: { staggerChildren: 0.05, staggerDirection: -1 } },
};

const itemVariants = {
  open: {
    y: 0,
    opacity: 1,
    transition: { y: { stiffness: 1000, velocity: -100 } },
  },
  closed: {
    y: 30,
    opacity: 0,
    transition: { y: { stiffness: 1000 } },
  },
};

// Measures the mobile menu container so the reveal circle can be sized
// large enough to cover the full screen regardless of viewport height.
const useDimensions = (ref) => {
  const dimensions = useRef({ width: 0, height: 0 });
  useEffect(() => {
    if (ref.current) {
      dimensions.current.width = ref.current.offsetWidth;
      dimensions.current.height = ref.current.offsetHeight;
    }
  }, [ref]);
  return dimensions.current;
};

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const { height } = useDimensions(containerRef);
  const navigate = useNavigate();

  // Lock body scroll while the mobile menu is open.
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  // Close on Escape for keyboard users.
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Close the menu first, then navigate once the collapse animation
  // has started, so the reveal/close motion doesn't get cut off.
  const handleNavigation = (to) => {
    setIsOpen(false);
    setTimeout(() => navigate(to), 350);
  };

  return (
    <motion.div
      className="relative z-50 px-4 py-4 sm:px-6"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <nav className="relative z-50 backdrop-blur-[10px] bg-black/40 text-white font-medium p-1 flex items-center justify-between max-w-4xl mx-auto rounded-full text-sm">
        <Link to="/" onClick={() => setIsOpen(false)} className="logo ms-2">
          <img
            src={Logo}
            alt="Scapes and Kraft"
            className="h-10 lg:h-13 w-auto"
          />
        </Link>

        <ul className="hidden lg:flex gap-8 text-white">
          {NAV_LINKS.map((link) => (
            <li key={link.label}>
              <Link
                to={link.to}
                className="relative py-1 transition-colors hover:text-white/70 after:content-[''] after:absolute after:left-0 after:-bottom-1 after:h-[1.5px] after:w-0 after:bg-white after:transition-all after:duration-300 hover:after:w-full"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden lg:flex me-2">
          <Link
            to="/#about"
            className="bg-[#256a48] text-white px-6 py-2 rounded-full transition-colors hover:bg-[#1e5539]"
          >
            Get Started
          </Link>
        </div>

        <motion.button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isOpen}
          className="block lg:hidden me-2 text-white p-1"
          whileTap={{ scale: 0.9 }}
          animate={{ rotate: isOpen ? 90 : 0 }}
          transition={{ duration: 0.3 }}
        >
          {isOpen ? <X size={22} /> : <Menu size={22} />}
        </motion.button>
      </nav>

      {/* Mobile menu */}
      <motion.div
        initial={false}
        animate={isOpen ? "open" : "closed"}
        custom={height}
        ref={containerRef}
        className="fixed inset-0 lg:hidden"
        style={{ zIndex: 40, pointerEvents: isOpen ? "auto" : "none" }}
      >
        <motion.div
          variants={sidebarVariants}
          className="absolute inset-0 backdrop-blur-[10px] bg-black/60"
        />

        <motion.nav
          variants={navVariants}
          className="relative flex flex-col justify-center h-full gap-3 px-8"
        >
          {NAV_LINKS.map((link) => (
            <motion.div key={link.label} variants={itemVariants}>
              <button
                type="button"
                onClick={() => handleNavigation(link.to)}
                className="text-white text-2xl font-semibold py-2 hover:text-white/70 transition-colors"
              >
                {link.label}
              </button>
            </motion.div>
          ))}

          <motion.div variants={itemVariants} className="mt-6">
            <button
              type="button"
              onClick={() => handleNavigation("/#about")}
              className="bg-[#256a48] text-white px-8 py-3 rounded-sm w-full text-base font-semibold hover:bg-[#1e5539] transition-colors"
            >
              Get Started
            </button>
          </motion.div>
        </motion.nav>
      </motion.div>
    </motion.div>
  );
};

export default Navigation;