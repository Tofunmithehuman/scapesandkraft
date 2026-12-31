import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "../../api/axiosClient";
import { uploadProgress } from "../../utils/media";

export const MAX_GALLERY_IMAGES = 10;

export const fetchImages = createAsyncThunk("gallery/fetchImages", async () => {
  const { data } = await axiosClient.get("/images");
  return data;
});

export const addImage = createAsyncThunk(
  "gallery/addImage",
  async ({ title, file, onProgress }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("image", file);
      const { data } = await axiosClient.post(
        "/images",
        formData,
        uploadProgress(onProgress),
      );
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to add image.");
    }
  },
);

export const updateImage = createAsyncThunk(
  "gallery/updateImage",
  async ({ id, title, file, onProgress }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      if (title) formData.append("title", title);
      if (file) formData.append("image", file);
      const { data } = await axiosClient.put(
        `/images/${id}`,
        formData,
        uploadProgress(onProgress),
      );
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to update image.");
    }
  },
);

export const deleteImage = createAsyncThunk(
  "gallery/deleteImage",
  async (id, { rejectWithValue }) => {
    try {
      await axiosClient.delete(`/images/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to delete image.");
    }
  },
);

const gallerySlice = createSlice({
  name: "gallery",
  initialState: {
    items: [],
    status: "idle", // idle | loading | succeeded | failed
    error: null,
    actionError: null,
  },
  reducers: {
    clearGalleryError: (state) => {
      state.actionError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchImages.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchImages.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchImages.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      .addCase(addImage.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(addImage.rejected, (state, action) => {
        state.actionError = action.payload;
      })
      .addCase(updateImage.fulfilled, (state, action) => {
        const idx = state.items.findIndex((i) => i._id === action.payload._id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(updateImage.rejected, (state, action) => {
        state.actionError = action.payload;
      })
      .addCase(deleteImage.fulfilled, (state, action) => {
        state.items = state.items.filter((i) => i._id !== action.payload);
      })
      .addCase(deleteImage.rejected, (state, action) => {
        state.actionError = action.payload;
      });
  },
});

export const { clearGalleryError } = gallerySlice.actions;
export default gallerySlice.reducer;