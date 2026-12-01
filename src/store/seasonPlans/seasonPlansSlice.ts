import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import FT_API from "../../api/api";

export type SeasonBlockKind = "PREP" | "COMP" | "TRANS";

export type SeasonBlock = {
  id?: number;
  kind: SeasonBlockKind;
  titleUz?: string | null;
  titleRu?: string | null;
  weeks: number;
  focusUz?: string | null;
  focusRu?: string | null;
  sequenceOrder: number;
};

export type SeasonPlan = {
  id: number;
  title: string;
  ageCategoryId: number | null;
  startDate: string | null;
  blocks: SeasonBlock[];
  createdAt: string;
  updatedAt: string;
};

type SeasonPlansState = {
  list: SeasonPlan[];
  listLoading: boolean;
  listError: string;
  current: SeasonPlan | null;
  saving: boolean;
};

const unwrap = (raw: any) => raw?.data ?? raw;

export const fetchSeasonPlans = createAsyncThunk<
  SeasonPlan[],
  void,
  { rejectValue: string }
>("seasonPlans/fetchList", async (_, { rejectWithValue }) => {
  try {
    const res = await FT_API.get("/me/season-plans");
    return (unwrap(res.data) ?? []) as SeasonPlan[];
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || err?.message || "Failed to load plans"
    );
  }
});

export const fetchSeasonPlanById = createAsyncThunk<
  SeasonPlan,
  number | string,
  { rejectValue: string }
>("seasonPlans/fetchById", async (id, { rejectWithValue }) => {
  try {
    const res = await FT_API.get(`/me/season-plans/${id}`);
    return unwrap(res.data) as SeasonPlan;
  } catch (err: any) {
    return rejectWithValue(err?.message || "Failed to load plan");
  }
});

type SeasonPayload = {
  title: string;
  ageCategoryId?: number | null;
  startDate?: string | null;
  blocks: Omit<SeasonBlock, "id">[];
};

export const createSeasonPlan = createAsyncThunk<
  SeasonPlan,
  SeasonPayload,
  { rejectValue: string }
>("seasonPlans/create", async (body, { rejectWithValue }) => {
  try {
    const res = await FT_API.post("/me/season-plans", body);
    return unwrap(res.data) as SeasonPlan;
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || err?.message || "Failed to save plan"
    );
  }
});

export const updateSeasonPlan = createAsyncThunk<
  SeasonPlan,
  { id: number } & SeasonPayload,
  { rejectValue: string }
>("seasonPlans/update", async ({ id, ...body }, { rejectWithValue }) => {
  try {
    const res = await FT_API.patch(`/me/season-plans/${id}`, body);
    return unwrap(res.data) as SeasonPlan;
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || err?.message || "Failed to update plan"
    );
  }
});

export const deleteSeasonPlan = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>("seasonPlans/delete", async (id, { rejectWithValue }) => {
  try {
    await FT_API.delete(`/me/season-plans/${id}`);
    return id;
  } catch (err: any) {
    return rejectWithValue(err?.message || "Failed to delete plan");
  }
});

const initialState: SeasonPlansState = {
  list: [],
  listLoading: false,
  listError: "",
  current: null,
  saving: false,
};

const slice = createSlice({
  name: "seasonPlans",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSeasonPlans.pending, (state) => {
        state.listLoading = true;
        state.listError = "";
      })
      .addCase(fetchSeasonPlans.fulfilled, (state, action) => {
        state.listLoading = false;
        state.list = action.payload;
      })
      .addCase(fetchSeasonPlans.rejected, (state, action) => {
        state.listLoading = false;
        state.listError = action.payload || "Error";
      })
      .addCase(fetchSeasonPlanById.fulfilled, (state, action) => {
        state.current = action.payload;
      })
      .addCase(createSeasonPlan.pending, (state) => {
        state.saving = true;
      })
      .addCase(createSeasonPlan.fulfilled, (state, action) => {
        state.saving = false;
        state.list.unshift(action.payload);
      })
      .addCase(createSeasonPlan.rejected, (state) => {
        state.saving = false;
      })
      .addCase(updateSeasonPlan.pending, (state) => {
        state.saving = true;
      })
      .addCase(updateSeasonPlan.fulfilled, (state, action) => {
        state.saving = false;
        const i = state.list.findIndex((x) => x.id === action.payload.id);
        if (i >= 0) state.list[i] = action.payload;
        state.current = action.payload;
      })
      .addCase(updateSeasonPlan.rejected, (state) => {
        state.saving = false;
      })
      .addCase(deleteSeasonPlan.fulfilled, (state, action) => {
        state.list = state.list.filter((x) => x.id !== action.payload);
      });
  },
});

export const seasonPlansReducer = slice.reducer;
