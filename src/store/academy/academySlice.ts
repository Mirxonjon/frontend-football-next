import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import FT_API from "../../api/api";

export type AcademyMember = {
  id: number;
  ownerId: number;
  email: string;
  createdAt: string;
};

export type AcademyStatus = {
  hasAccess: boolean;
  sharedCount: number;
  sharedWithMe: number;
};

type AcademyState = {
  members: AcademyMember[];
  loading: boolean;
  error: string;
  saving: boolean;
  status: AcademyStatus | null;
};

const unwrap = (raw: any) => raw?.data ?? raw;

export const fetchAcademyMembers = createAsyncThunk<
  AcademyMember[],
  void,
  { rejectValue: string }
>("academy/fetchMembers", async (_, { rejectWithValue }) => {
  try {
    const res = await FT_API.get("/me/academy/members");
    return (unwrap(res.data) ?? []) as AcademyMember[];
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || err?.message || "Failed to load members"
    );
  }
});

export const setAcademyMembers = createAsyncThunk<
  AcademyMember[],
  string[],
  { rejectValue: string }
>("academy/setMembers", async (emails, { rejectWithValue }) => {
  try {
    const res = await FT_API.put("/me/academy/members", { emails });
    return unwrap(res.data) as AcademyMember[];
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || err?.message || "Failed to save members"
    );
  }
});

export const fetchAcademyStatus = createAsyncThunk<
  AcademyStatus,
  void,
  { rejectValue: string }
>("academy/fetchStatus", async (_, { rejectWithValue }) => {
  try {
    const res = await FT_API.get("/me/academy/status");
    return unwrap(res.data) as AcademyStatus;
  } catch (err: any) {
    return rejectWithValue(err?.message || "Failed to load status");
  }
});

const initialState: AcademyState = {
  members: [],
  loading: false,
  error: "",
  saving: false,
  status: null,
};

const slice = createSlice({
  name: "academy",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAcademyMembers.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(fetchAcademyMembers.fulfilled, (state, action) => {
        state.loading = false;
        state.members = action.payload;
      })
      .addCase(fetchAcademyMembers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Error";
      })
      .addCase(setAcademyMembers.pending, (state) => {
        state.saving = true;
      })
      .addCase(setAcademyMembers.fulfilled, (state, action) => {
        state.saving = false;
        state.members = action.payload;
      })
      .addCase(setAcademyMembers.rejected, (state) => {
        state.saving = false;
      })
      .addCase(fetchAcademyStatus.fulfilled, (state, action) => {
        state.status = action.payload;
      });
  },
});

export const academyReducer = slice.reducer;
