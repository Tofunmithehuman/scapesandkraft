import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Video } from "./Media";

const buttonClass =
  "bg-[#256a48] hover:bg-[#1e5539] text-white p-2.5 rounded-sm shadow-md transition-colors";

// Full screen image and video viewer. <dialog> traps focus and closes on Escape for us.
const Lightbox = ({ images, index, onChange, onClose }) => {
  const ref = useRef(null);
  const many = images.length > 1;
  const current = images[index];
  const step = (by) => onChange((index + by + images.length) % images.length);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const handleKeyDown = (e) => {
    // On a video, the arrow keys belong to its own controls (seeking)
    if (e.target.tagName === "VIDEO") return;
    if (many && e.key === "ArrowLeft") step(-1);
    if (many && e.key === "ArrowRight") step(1);
  };

  if (!current) return null;

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onKeyDown={handleKeyDown}
      aria-label={current.title}
      className="fixed inset-0 m-0 w-full h-full max-w-none max-h-none bg-[#f0f1f2] p-0"
    >
      <div className="h-full flex flex-col">
        <div className="flex justify-end p-3 sm:p-4">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={buttonClass}
          >
            <X size={24} strokeWidth={2.5} />
          </button>
        </div>

        {/* Clicking the space around the image closes the viewer */}
        <div
          className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 px-4 sm:px-8 pb-4"
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          {/* The height limit leaves room for the close button, title and arrows */}
          {current.type === "video" ? (
            <Video
              key={current.src}
              url={current.src}
              controls
              autoPlay
              aria-label={current.title}
              className="w-full h-[calc(100dvh-15rem)] object-contain"
            />
          ) : (
          <img
            src={current.src}
            alt={current.title}
            className="max-w-full max-h-[calc(100dvh-15rem)] object-contain rounded-sm shadow-lg"
          />
          )}
          <div className="flex items-center justify-center gap-2 max-w-full">
            <span className="h-3 w-3 shrink-0 rounded-full bg-[#256a48]" />
            <h2 className="text-lg font-semibold text-black/90 text-center">
              {current.title}
            </h2>
          </div>
        </div>

        {many && (
          <div className="flex items-center justify-center gap-6 pb-6">
            <button type="button" onClick={() => step(-1)} aria-label="Previous" className={buttonClass}>
              <ChevronLeft size={20} />
            </button>
            <p className="text-sm text-black/60 min-w-16 text-center">
              {index + 1} of {images.length}
            </p>
            <button type="button" onClick={() => step(1)} aria-label="Next" className={buttonClass}>
              <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
};

export default Lightbox;