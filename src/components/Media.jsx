import { useEffect, useRef } from "react";
import { isVideoFile, videoPoster, videoSources } from "../utils/media";

export const Video = ({ url, ...props }) => (
  <video poster={videoPoster(url)} playsInline preload="metadata" {...props}>
    {videoSources(url).map((src) => (
      <source key={src} src={src} />
    ))}
  </video>
);

// Shows the whole image inside a fixed frame, with a blurred copy filling the gaps
export const FramedImage = ({ src, alt, className = "", imgClassName = "", ...props }) => (
  <div className={`relative overflow-hidden ${className}`}>
    <img
      src={src}
      alt=""
      aria-hidden="true"
      className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl"
      {...props}
    />
    <img
      src={src}
      alt={alt}
      className={`relative w-full h-full object-contain ${imgClassName}`}
      {...props}
    />
  </div>
);

// Preview of a file that has been picked but not uploaded yet
export const FilePreview = ({ file, className }) => {
  const ref = useRef(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    ref.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return isVideoFile(file) ? (
    <video ref={ref} muted playsInline preload="metadata" className={className} />
  ) : (
    <img ref={ref} alt={file.name} className={className} />
  );
};