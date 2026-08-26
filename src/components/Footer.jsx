import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Logo from "../assets/logo.png";

const FacebookIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M13.5 21v-7.2h2.4l.36-2.8h-2.76v-1.8c0-.81.22-1.36 1.39-1.36h1.48V5.32c-.26-.03-1.14-.11-2.17-.11-2.15 0-3.62 1.31-3.62 3.72v2.07H8.18v2.8h2.4V21h2.92Z" />
  </svg>
);

const InstagramIcon = (props) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
);

const WhatsappIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.79.47 3.47 1.29 4.93L2 22l5.3-1.39a9.87 9.87 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.51 2 12.04 2Zm5.79 14.09c-.24.68-1.4 1.32-1.93 1.4-.5.08-1.11.11-1.79-.11-.41-.13-.94-.3-1.62-.6-2.86-1.24-4.72-4.14-4.86-4.33-.14-.19-1.16-1.55-1.16-2.96 0-1.4.73-2.09 1-2.38.24-.26.53-.32.71-.32.18 0 .35 0 .5.01.16.01.38-.06.6.46.24.57.81 1.98.88 2.13.07.14.12.31.02.5-.09.19-.14.31-.28.48-.14.17-.29.37-.42.5-.14.14-.28.29-.12.57.16.28.71 1.17 1.52 1.9 1.05.94 1.93 1.23 2.21 1.37.28.14.45.12.61-.07.17-.19.7-.82.89-1.1.19-.28.38-.23.63-.14.26.09 1.63.77 1.91.91.28.14.47.21.54.33.07.12.07.68-.17 1.36Z" />
  </svg>
);

// TODO: swap in your real profile URLs and WhatsApp number.
const SOCIAL_LINKS = [
  // {
  //   name: "Facebook",
  //   href: "https://facebook.com/scapesandkraft",
  //   Icon: FacebookIcon,
  // },
  {
    name: "Instagram",
    href: "https://www.instagram.com/scapesandkraftt",
    Icon: InstagramIcon,
  },
  {
    name: "WhatsApp",
    href: "https://wa.me/2348113636940",
    Icon: WhatsappIcon,
  },
];

const QUICK_LINKS = [
  { label: "About Us", to: "/#about" },
  { label: "Gallery", to: "/#gallery" },
  { label: "Blog", to: "/#blog" },
  { label: "Contact", to: "/#contact" },
];

const Footer = () => {
  return (
    <footer className="bg-[#256a48] text-white">
      <motion.div
        className="max-w-6xl mx-auto px-6 py-14"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-10">
          {/* Brand */}
          <div className="md:w-1/3">
            <Link to="/">
              <img src={Logo} alt="Scapes and Kraft" className="h-10 w-auto" />
            </Link>
            <p className="mt-4 text-sm text-white/70 max-w-xs">
              Building lasting legacies through quality craftsmanship, from
              concept to concrete.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-xs font-semibold tracking-wide uppercase text-white/60 mb-4">
              Quick Links
            </h3>
            <ul className="flex flex-col gap-3 text-sm">
              {QUICK_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-white/80 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Social */}
          <div>
            <h3 className="text-xs font-semibold tracking-wide uppercase text-white/60 mb-4">
              Follow Us
            </h3>
            <div className="flex items-center gap-3">
              {SOCIAL_LINKS.map(({ name, href, Icon }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={name}
                  className="h-10 w-10 flex items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/15 text-xs text-white/60">
          <p>
            &copy; {new Date().getFullYear()} Scapes &amp; Kraft Concept Ltd.
            All rights reserved.
          </p>
        </div>
      </motion.div>
    </footer>
  );
};

export default Footer;