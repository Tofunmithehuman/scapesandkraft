// Keep these in step with the backend (middleware/upload.js)
export const MAX_IMAGE_MB = 5;
export const MAX_VIDEO_MB = 100;
export const MAX_BLOG_MEDIA = 10;

export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/gif";
export const MEDIA_ACCEPT = `${IMAGE_ACCEPT},video/mp4,video/webm,video/quicktime`;

export const isVideoFile = (file) => file.type.startsWith("video/");

// Returns an error message, or null if the file can be uploaded
export const checkFile = (file, { allowVideo = true } = {}) => {
  const accept = allowVideo ? MEDIA_ACCEPT : IMAGE_ACCEPT;
  if (!accept.split(",").includes(file.type)) {
    return `${file.name} is not a supported file type.`;
  }
  const max = isVideoFile(file) ? MAX_VIDEO_MB : MAX_IMAGE_MB;
  if (file.size > max * 1024 * 1024) {
    return `${file.name} is too large. The limit is ${max}MB.`;
  }
  return null;
};

const withExtension = (url, ext) => url.replace(/\.[^/.]+$/, `.${ext}`);

// Cloudinary makes a still frame when a video URL ends in .jpg
export const videoPoster = (url) => withExtension(url, "jpg");

// .mov doesn't play in every browser, so ask Cloudinary for mp4 first
export const videoSources = (url) =>
  /\.mov$/i.test(url) ? [withExtension(url, "mp4"), url] : [url];

export const uploadProgress = (onProgress) => ({
  onUploadProgress: (e) => {
    if (e.total) onProgress?.(Math.round((e.loaded / e.total) * 100));
  },
});