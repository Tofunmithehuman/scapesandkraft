import axios from "axios";
import axiosClient from "../api/axiosClient";
import { isVideoFile } from "./media";

// Sends one file straight to Cloudinary, using a signature from our API
const uploadFile = async (file, folder, onBytes) => {
  const { data: signed } = await axiosClient.post("/uploads/signature", {
    folder,
    type: isVideoFile(file) ? "video" : "image",
  });

  const formData = new FormData();
  Object.entries(signed.fields).forEach(([key, value]) => formData.append(key, value));
  formData.append("file", file);

  // Plain axios, so the admin token is never sent to Cloudinary
  const { data } = await axios.post(signed.url, formData, {
    onUploadProgress: (e) => onBytes(Math.min(e.loaded, file.size)),
  });

  return {
    publicId: data.public_id,
    url: data.secure_url,
    version: data.version,
    signature: data.signature,
    mediaType: data.resource_type,
  };
};

// Uploads files one at a time and reports overall progress from 0 to 100
export const uploadFiles = async (files, folder, onProgress) => {
  const total = files.reduce((sum, f) => sum + f.size, 0);
  const uploaded = [];
  let done = 0;

  for (const file of files) {
    uploaded.push(
      await uploadFile(file, folder, (bytes) =>
        onProgress?.(Math.round(((done + bytes) / total) * 100)),
      ),
    );
    done += file.size;
  }

  return uploaded;
};

// Errors can come from Cloudinary or from our API
export const errorMessage = (err, fallback) =>
  err.response?.data?.error?.message || err.response?.data?.message || fallback;