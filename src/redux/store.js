import { configureStore } from "@reduxjs/toolkit";
import galleryReducer from "./slices/gallerySlice";
import blogReducer from "./slices/blogSlice";
import authReducer from "./slices/authSlice";
import contactReducer from "./slices/contactSlice";

export const store = configureStore({
  reducer: {
    gallery: galleryReducer,
    blog: blogReducer,
    auth: authReducer,
    contact: contactReducer,
  },
});

export default store;
