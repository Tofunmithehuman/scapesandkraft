import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "../../api/axiosClient";
import { uploadFiles, errorMessage } from "../../utils/upload";

export const MAX_BLOG_POSTS = 10;

export const fetchBlogs = createAsyncThunk("blog/fetchBlogs", async () => {
  const { data } = await axiosClient.get("/blogs");
  return data;
});

export const fetchBlogBySlug = createAsyncThunk(
  "blog/fetchBlogBySlug",
  async (slug, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.get(`/blogs/${slug}`);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Post not found.");
    }
  },
);

export const addBlog = createAsyncThunk(
  "blog/addBlog",
  async (
    { title, category, excerpt, content, date, file, media = [], onProgress },
    { rejectWithValue },
  ) => {
    try {
      const [image, ...extra] = await uploadFiles(
        [file, ...media],
        "blog",
        onProgress,
      );
      const { data } = await axiosClient.post("/blogs", {
        title,
        category,
        excerpt,
        content,
        date,
        image,
        media: extra,
      });
      return data;
    } catch (err) {
      return rejectWithValue(errorMessage(err, "Failed to add blog post."));
    }
  },
);

export const updateBlog = createAsyncThunk(
  "blog/updateBlog",
  async (
    {
      id,
      title,
      category,
      excerpt,
      content,
      date,
      file,
      media = [],
      removeMedia = [],
      onProgress,
    },
    { rejectWithValue },
  ) => {
    try {
      const uploaded = await uploadFiles(
        file ? [file, ...media] : media,
        "blog",
        onProgress,
      );
      const image = file ? uploaded.shift() : undefined;
      const { data } = await axiosClient.put(`/blogs/${id}`, {
        title,
        category,
        excerpt,
        content,
        date,
        image,
        media: uploaded,
        removeMedia,
      });
      return data;
    } catch (err) {
      return rejectWithValue(errorMessage(err, "Failed to update blog post."));
    }
  },
);

export const deleteBlog = createAsyncThunk(
  "blog/deleteBlog",
  async (id, { rejectWithValue }) => {
    try {
      await axiosClient.delete(`/blogs/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to delete blog post.",
      );
    }
  },
);

const blogSlice = createSlice({
  name: "blog",
  initialState: {
    items: [],
    current: null,
    status: "idle",
    error: null,
    actionError: null,
  },
  reducers: {
    clearBlogError: (state) => {
      state.actionError = null;
    },
    clearCurrentBlog: (state) => {
      state.current = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBlogs.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchBlogs.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchBlogs.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      .addCase(fetchBlogBySlug.pending, (state) => {
        state.current = null;
        state.status = "loading";
      })
      .addCase(fetchBlogBySlug.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.current = action.payload;
      })
      .addCase(fetchBlogBySlug.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(addBlog.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(addBlog.rejected, (state, action) => {
        state.actionError = action.payload;
      })
      .addCase(updateBlog.fulfilled, (state, action) => {
        const idx = state.items.findIndex((b) => b._id === action.payload._id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(updateBlog.rejected, (state, action) => {
        state.actionError = action.payload;
      })
      .addCase(deleteBlog.fulfilled, (state, action) => {
        state.items = state.items.filter((b) => b._id !== action.payload);
      })
      .addCase(deleteBlog.rejected, (state, action) => {
        state.actionError = action.payload;
      });
  },
});

export const { clearBlogError, clearCurrentBlog } = blogSlice.actions;
export default blogSlice.reducer;
