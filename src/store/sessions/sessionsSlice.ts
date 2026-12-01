import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import FT_API from "../../api/api";
import type { DrillMediaType } from "../drills/drillsSlice";

export type SessionPhase = "WARMUP" | "MAIN" | "COOLDOWN";
export type SessionStatus = "DRAFT" | "PLANNED" | "DONE";

export type SessionDrillPreview = {
  id: number;
  titleUz: string;
  titleRu: string;
  mediaType: DrillMediaType;
  thumbnailUrl: string | null;
  isFree: boolean;
};

export type SessionItem = {
  id?: number;
  phase: SessionPhase;
  drillId?: number | null;
  drill?: SessionDrillPreview | null;
  titleUz?: string | null;
  titleRu?: string | null;
  durationMin?: number | null;
  notesUz?: string | null;
  notesRu?: string | null;
  sequenceOrder: number;
};

export type TrainingSession = {
  id: number;
  title: string;
  ageCategoryId: number | null;
  ageCategory?: { id: number; titleUz: string; titleRu: string } | null;
  teamId?: number | null;
  team?: { id: number; name: string } | null;
  scheduledDate?: string | null;
  scheduledTime?: string | null;
  notes?: string | null;
  tasks?: string | null;
  place?: string | null;
  equipment?: string | null;
  status?: SessionStatus;
  items: SessionItem[];
  _count?: { items: number };
  createdAt: string;
  updatedAt: string;
};

type SessionsState = {
  list: TrainingSession[];
  listLoading: boolean;
  listError: string;
  saving: boolean;
  current: TrainingSession | null;
  currentLoading: boolean;
};

const unwrap = (raw: any) => raw?.data ?? raw;

export const fetchSessions = createAsyncThunk<
  TrainingSession[],
  void,
  { rejectValue: string }
>("sessions/fetchList", async (_, { rejectWithValue }) => {
  try {
    const res = await FT_API.get("/me/sessions");
    return (unwrap(res.data) ?? []) as TrainingSession[];
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || err?.message || "Failed to load sessions"
    );
  }
});

export const fetchSessionById = createAsyncThunk<
  TrainingSession,
  number | string,
  { rejectValue: string }
>("sessions/fetchById", async (id, { rejectWithValue }) => {
  try {
    const res = await FT_API.get(`/me/sessions/${id}`);
    return unwrap(res.data) as TrainingSession;
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || err?.message || "Failed to load session"
    );
  }
});

type SessionPayload = {
  title: string;
  ageCategoryId?: number | null;
  teamId?: number | null;
  scheduledDate?: string | null;
  scheduledTime?: string | null;
  notes?: string | null;
  tasks?: string | null;
  place?: string | null;
  equipment?: string | null;
  status?: SessionStatus;
  items: Omit<SessionItem, "id" | "drill">[];
};

export const createSession = createAsyncThunk<
  TrainingSession,
  SessionPayload,
  { rejectValue: string }
>("sessions/create", async (body, { rejectWithValue }) => {
  try {
    const res = await FT_API.post("/me/sessions", body);
    return unwrap(res.data) as TrainingSession;
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || err?.message || "Failed to save session"
    );
  }
});

export const updateSession = createAsyncThunk<
  TrainingSession,
  { id: number } & SessionPayload,
  { rejectValue: string }
>("sessions/update", async ({ id, ...body }, { rejectWithValue }) => {
  try {
    const res = await FT_API.patch(`/me/sessions/${id}`, body);
    return unwrap(res.data) as TrainingSession;
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || err?.message || "Failed to update session"
    );
  }
});

export const setSessionStatus = createAsyncThunk<
  TrainingSession,
  { id: number; status: SessionStatus },
  { rejectValue: string }
>("sessions/setStatus", async ({ id, status }, { rejectWithValue }) => {
  try {
    // Status-only PATCH: the backend leaves items untouched when `items` is
    // omitted, so this is safe without re-sending the whole builder payload.
    const res = await FT_API.patch(`/me/sessions/${id}`, { status });
    return unwrap(res.data) as TrainingSession;
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || err?.message || "Failed to update status"
    );
  }
});

export const deleteSession = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>("sessions/delete", async (id, { rejectWithValue }) => {
  try {
    await FT_API.delete(`/me/sessions/${id}`);
    return id;
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || err?.message || "Failed to delete session"
    );
  }
});

const initialState: SessionsState = {
  list: [],
  listLoading: false,
  listError: "",
  saving: false,
  current: null,
  currentLoading: false,
};

const slice = createSlice({
  name: "sessions",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSessions.pending, (state) => {
        state.listLoading = true;
        state.listError = "";
      })
      .addCase(fetchSessions.fulfilled, (state, action) => {
        state.listLoading = false;
        state.list = action.payload;
      })
      .addCase(fetchSessions.rejected, (state, action) => {
        state.listLoading = false;
        state.listError = action.payload || "Error";
      })
      .addCase(fetchSessionById.pending, (state) => {
        state.currentLoading = true;
      })
      .addCase(fetchSessionById.fulfilled, (state, action) => {
        state.currentLoading = false;
        state.current = action.payload;
      })
      .addCase(fetchSessionById.rejected, (state) => {
        state.currentLoading = false;
      })
      .addCase(createSession.pending, (state) => {
        state.saving = true;
      })
      .addCase(createSession.fulfilled, (state, action) => {
        state.saving = false;
        state.list.unshift(action.payload);
        state.current = action.payload;
      })
      .addCase(createSession.rejected, (state) => {
        state.saving = false;
      })
      .addCase(updateSession.pending, (state) => {
        state.saving = true;
      })
      .addCase(updateSession.fulfilled, (state, action) => {
        state.saving = false;
        const i = state.list.findIndex((x) => x.id === action.payload.id);
        if (i >= 0) state.list[i] = action.payload;
        state.current = action.payload;
      })
      .addCase(updateSession.rejected, (state) => {
        state.saving = false;
      })
      .addCase(setSessionStatus.fulfilled, (state, action) => {
        const i = state.list.findIndex((x) => x.id === action.payload.id);
        if (i >= 0) {
          // The status PATCH returns the session without its _count/items include,
          // so merge to preserve the list row's existing meta.
          state.list[i] = { ...state.list[i], ...action.payload };
        }
      })
      .addCase(deleteSession.fulfilled, (state, action) => {
        state.list = state.list.filter((x) => x.id !== action.payload);
        if (state.current?.id === action.payload) state.current = null;
      });
  },
});

export const sessionsReducer = slice.reducer;
