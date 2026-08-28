import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "../../api/axiosClient";

export const submitContact = createAsyncThunk(
  "contact/submit",
  async ({ name, email, message }, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.post("/contact", { name, email, message });
      return data.message;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Something went wrong. Please try again.");
    }
  },
);

const contactSlice = createSlice({
  name: "contact",
  initialState: {
    status: "idle", // idle | loading | succeeded | failed
    successMessage: null,
    error: null,
  },
  reducers: {
    resetContact: (state) => {
      state.status = "idle";
      state.successMessage = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitContact.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(submitContact.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.successMessage = action.payload;
      })
      .addCase(submitContact.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export const { resetContact } = contactSlice.actions;
export default contactSlice.reducer;
