import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import FT_API from "../../api/api";

// ── Canonical animation schema ───────────────────────────────────────────
// Shared by the DrillAnimation SVG player and the Pro Football importer.
// Coordinate space defaults to a 200x110 pitch. Each actor's `path` holds one
// [x, y] per keyframe; the player interpolates between consecutive points.
export type AnimActor = {
  id: string;
  kind?: "player" | "ball";
  color?: string;
  num?: number;
  label?: string;
  path: [number, number][];
};

export type AnimFieldItem = {
  type:
    | "cone"
    | "goal"
    | "minigoal"
    | "hurdle"
    | "ladder"
    | "line"
    | "text"
    | "mark";
  x?: number;
  y?: number;
  x2?: number;
  y2?: number;
  color?: string;
  text?: string;
  size?: number;
};

export type DrillAnimationData = {
  field?: AnimFieldItem[];
  actors?: AnimActor[];
  ball?: string[];
  steps?: number;
  speed?: number;
  width?: number;
  height?: number;
  variant?: string;
  // PF import v2: sahna asliday saqlanadi — format "pf" bo'lsa `scene`
  // (BookScene) PF dvigateli bilan chiziladi; actors/field ishlatilmaydi.
  format?: "pf" | string;
  scene?: unknown;
  dia?: string | null;
  source?: string | null;
};

export type DrillMediaType = "ANIMATION" | "VIDEO" | "BOTH";

export type DrillAgeCategory = {
  id: number;
  titleUz: string;
  titleRu: string;
  minAge: number;
  maxAge: number;
};

export type Drill = {
  id: number;
  titleUz: string;
  titleRu: string;
  descriptionUz: string | null;
  descriptionRu: string | null;
  developsUz?: string | null;
  developsRu?: string | null;
  tipsUz?: string | null;
  tipsRu?: string | null;
  doseUz?: string | null;
  doseRu?: string | null;
  mediaType: DrillMediaType;
  animation?: DrillAnimationData | null;
  videoUrl: string | null;
  thumbnailUrl: string | null;
  // PF katalog meta (import v2)
  durationMin?: number | null;
  players?: string | null;
  category?: string | null; // phys | tech | tact | gk
  ageLabel?: string | null; // "U6–U8", "Pro"
  equipmentUz?: string | null;
  equipmentRu?: string | null;
  isFree: boolean;
  isLocked: boolean;
  isFavorite: boolean;
  sortOrder: number;
  trainingCategoryId: number | null;
  ageCategories?: DrillAgeCategory[];
  createdAt: string;
  updatedAt: string;
};

export type DrillsPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type DrillSortBy = "id" | "createdAt" | "sortOrder";
export type SortOrder = "asc" | "desc";

type DrillsState = {
  list: Drill[];
  listLoading: boolean;
  listError: string;
  pagination: DrillsPagination;
  mediaType: DrillMediaType | null;
  favoritedOnly: boolean;
  sortBy: DrillSortBy;
  sortOrder: SortOrder;
  current: Drill | null;
  currentLoading: boolean;
  currentError: string;
};

type FetchDrillsArgs = {
  page?: number;
  limit?: number;
  all?: boolean;
  ageCategoryId?: number;
  trainingCategoryId?: number;
  mediaType?: DrillMediaType | null;
  search?: string;
  isFree?: boolean;
  unlocked?: boolean;
  favorited?: boolean;
  sortBy?: DrillSortBy;
  sortOrder?: SortOrder;
};

type FetchListResult = {
  items: Drill[];
  pagination: DrillsPagination | null;
};

const normalize = (
  raw: any,
  fallbackPage: number,
  fallbackLimit: number
): FetchListResult => {
  let items: Drill[] = [];
  let meta: any = null;

  if (Array.isArray(raw?.data)) {
    items = raw.data;
    meta = raw.meta ?? raw.pagination ?? null;
  } else if (raw?.data?.items && Array.isArray(raw.data.items)) {
    items = raw.data.items;
    meta = raw.data.meta ?? raw.data.pagination ?? null;
  }

  if (!meta) {
    return {
      items,
      pagination: {
        page: fallbackPage,
        limit: fallbackLimit,
        total: items.length,
        totalPages: 1,
      },
    };
  }

  const limit = Number(meta.limit ?? meta.pageSize ?? fallbackLimit);
  const total = Number(meta.total ?? meta.totalItems ?? items.length);

  return {
    items,
    pagination: {
      page: Number(meta.page ?? meta.currentPage ?? fallbackPage),
      limit,
      total,
      totalPages: Number(meta.totalPages ?? Math.max(1, Math.ceil(total / limit))),
    },
  };
};

export const fetchDrills = createAsyncThunk<
  FetchListResult,
  FetchDrillsArgs,
  { state: any; rejectValue: string }
>("drills/fetchList", async (args, { getState, rejectWithValue }) => {
  try {
    const state = getState().drills as DrillsState;
    const page = args.page ?? state.pagination.page;
    const limit = args.limit ?? state.pagination.limit;

    const params: Record<string, any> = {};
    if (args.all) {
      params.all = true;
    } else {
      params.page = page;
      params.limit = limit;
    }
    if (args.ageCategoryId != null) params.ageCategoryId = args.ageCategoryId;
    if (args.trainingCategoryId != null)
      params.trainingCategoryId = args.trainingCategoryId;

    const mediaType =
      args.mediaType !== undefined ? args.mediaType : state.mediaType;
    if (mediaType) params.mediaType = mediaType;

    if (args.search) params.search = args.search;
    if (args.isFree) params.isFree = true;
    if (args.unlocked) params.unlocked = true;

    const favorited = args.favorited ?? state.favoritedOnly;
    if (favorited) params.favorited = true;

    const sortBy = args.sortBy ?? state.sortBy;
    const sortOrder = args.sortOrder ?? state.sortOrder;
    if (sortBy) params.sortBy = sortBy;
    if (sortOrder) params.sortOrder = sortOrder;

    const res = await FT_API.get("/drills", { params });
    return normalize(res.data, page, limit);
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || err?.message || "Failed to load drills"
    );
  }
});

export const fetchDrillById = createAsyncThunk<
  Drill,
  number | string,
  { rejectValue: string }
>("drills/fetchById", async (id, { rejectWithValue }) => {
  try {
    const res = await FT_API.get<{ status_code: number; data: Drill }>(
      `/drills/${id}`
    );
    return res.data.data;
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || err?.message || "Failed to load drill"
    );
  }
});

// Toggle favorite. Returns the drill id and its new favorite state so the
// reducer can patch both the list row and the current drill optimistically.
export const toggleDrillFavorite = createAsyncThunk<
  { drillId: number; isFavorite: boolean },
  { drillId: number; next: boolean },
  { rejectValue: string }
>("drills/toggleFavorite", async ({ drillId, next }, { rejectWithValue }) => {
  try {
    if (next) {
      await FT_API.post(`/me/drills/${drillId}/favorite`);
    } else {
      await FT_API.delete(`/me/drills/${drillId}/favorite`);
    }
    return { drillId, isFavorite: next };
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || err?.message || "Failed to update favorite"
    );
  }
});

const initialState: DrillsState = {
  list: [],
  listLoading: false,
  listError: "",
  pagination: { page: 1, limit: 12, total: 0, totalPages: 1 },
  mediaType: null,
  favoritedOnly: false,
  sortBy: "sortOrder",
  sortOrder: "asc",
  current: null,
  currentLoading: false,
  currentError: "",
};

const slice = createSlice({
  name: "drills",
  initialState,
  reducers: {
    setPage: (state, action: PayloadAction<number>) => {
      state.pagination.page = action.payload;
    },
    setLimit: (state, action: PayloadAction<number>) => {
      state.pagination.limit = action.payload;
      state.pagination.page = 1;
    },
    resetPage: (state) => {
      state.pagination.page = 1;
    },
    setMediaType: (state, action: PayloadAction<DrillMediaType | null>) => {
      state.mediaType = action.payload;
      state.pagination.page = 1;
    },
    setFavoritedOnly: (state, action: PayloadAction<boolean>) => {
      state.favoritedOnly = action.payload;
      state.pagination.page = 1;
    },
    setSort: (
      state,
      action: PayloadAction<{ sortBy: DrillSortBy; sortOrder: SortOrder }>
    ) => {
      state.sortBy = action.payload.sortBy;
      state.sortOrder = action.payload.sortOrder;
      state.pagination.page = 1;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDrills.pending, (state) => {
        state.listLoading = true;
        state.listError = "";
      })
      .addCase(fetchDrills.fulfilled, (state, action) => {
        state.listLoading = false;
        state.list = action.payload.items;
        if (action.payload.pagination) {
          state.pagination = action.payload.pagination;
        }
      })
      .addCase(fetchDrills.rejected, (state, action) => {
        state.listLoading = false;
        state.listError = action.payload || "Error";
      })
      .addCase(fetchDrillById.pending, (state, action) => {
        state.currentLoading = true;
        state.currentError = "";
        const incomingId = String(action.meta.arg);
        if (state.current && String(state.current.id) !== incomingId) {
          state.current = null;
        }
      })
      .addCase(fetchDrillById.fulfilled, (state, action) => {
        state.currentLoading = false;
        state.current = action.payload;
      })
      .addCase(fetchDrillById.rejected, (state, action) => {
        state.currentLoading = false;
        state.currentError = action.payload || "Error";
      })
      .addCase(toggleDrillFavorite.fulfilled, (state, action) => {
        const { drillId, isFavorite } = action.payload;
        const row = state.list.find((d) => d.id === drillId);
        if (row) row.isFavorite = isFavorite;
        if (state.current && state.current.id === drillId) {
          state.current.isFavorite = isFavorite;
        }
      });
  },
});

export const drillsActions = slice.actions;
export const drillsReducer = slice.reducer;
