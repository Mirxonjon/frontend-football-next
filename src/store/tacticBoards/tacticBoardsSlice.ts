import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import FT_API from "../../api/api";
import type { DrillAnimationData } from "../drills/drillsSlice";

export type TacticBoard = {
  id: number;
  title: string;
  data: DrillAnimationData;
  createdAt: string;
  updatedAt: string;
};

type TacticBoardsState = {
  list: TacticBoard[];
  listLoading: boolean;
  listError: string;
  saving: boolean;
  current: TacticBoard | null;
};

export const fetchTacticBoards = createAsyncThunk<
  TacticBoard[],
  void,
  { rejectValue: string }
>("tacticBoards/fetchList", async (_, { rejectWithValue }) => {
  try {
    const res = await FT_API.get("/me/tactic-boards");
    return (res.data?.data ?? res.data ?? []) as TacticBoard[];
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || err?.message || "Failed to load boards"
    );
  }
});

export const fetchTacticBoardById = createAsyncThunk<
  TacticBoard,
  number | string,
  { rejectValue: string }
>("tacticBoards/fetchById", async (id, { rejectWithValue }) => {
  try {
    const res = await FT_API.get(`/me/tactic-boards/${id}`);
    return (res.data?.data ?? res.data) as TacticBoard;
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || err?.message || "Failed to load board"
    );
  }
});

export const createTacticBoard = createAsyncThunk<
  TacticBoard,
  { title: string; data: DrillAnimationData },
  { rejectValue: string }
>("tacticBoards/create", async (body, { rejectWithValue }) => {
  try {
    const res = await FT_API.post("/me/tactic-boards", body);
    return (res.data?.data ?? res.data) as TacticBoard;
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || err?.message || "Failed to save board"
    );
  }
});

export const updateTacticBoard = createAsyncThunk<
  TacticBoard,
  { id: number; title?: string; data?: DrillAnimationData },
  { rejectValue: string }
>("tacticBoards/update", async ({ id, ...body }, { rejectWithValue }) => {
  try {
    const res = await FT_API.patch(`/me/tactic-boards/${id}`, body);
    return (res.data?.data ?? res.data) as TacticBoard;
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || err?.message || "Failed to update board"
    );
  }
});

export const deleteTacticBoard = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>("tacticBoards/delete", async (id, { rejectWithValue }) => {
  try {
    await FT_API.delete(`/me/tactic-boards/${id}`);
    return id;
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || err?.message || "Failed to delete board"
    );
  }
});

const initialState: TacticBoardsState = {
  list: [],
  listLoading: false,
  listError: "",
  saving: false,
  current: null,
};

const slice = createSlice({
  name: "tacticBoards",
  initialState,
  reducers: {
    setCurrent: (state, action: PayloadAction<TacticBoard | null>) => {
      state.current = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTacticBoards.pending, (state) => {
        state.listLoading = true;
        state.listError = "";
      })
      .addCase(fetchTacticBoards.fulfilled, (state, action) => {
        state.listLoading = false;
        state.list = action.payload;
      })
      .addCase(fetchTacticBoards.rejected, (state, action) => {
        state.listLoading = false;
        state.listError = action.payload || "Error";
      })
      .addCase(fetchTacticBoardById.fulfilled, (state, action) => {
        state.current = action.payload;
      })
      .addCase(createTacticBoard.pending, (state) => {
        state.saving = true;
      })
      .addCase(createTacticBoard.fulfilled, (state, action) => {
        state.saving = false;
        state.list.unshift(action.payload);
        state.current = action.payload;
      })
      .addCase(createTacticBoard.rejected, (state) => {
        state.saving = false;
      })
      .addCase(updateTacticBoard.pending, (state) => {
        state.saving = true;
      })
      .addCase(updateTacticBoard.fulfilled, (state, action) => {
        state.saving = false;
        const i = state.list.findIndex((b) => b.id === action.payload.id);
        if (i >= 0) state.list[i] = action.payload;
        state.current = action.payload;
      })
      .addCase(updateTacticBoard.rejected, (state) => {
        state.saving = false;
      })
      .addCase(deleteTacticBoard.fulfilled, (state, action) => {
        state.list = state.list.filter((b) => b.id !== action.payload);
        if (state.current?.id === action.payload) state.current = null;
      });
  },
});

export const tacticBoardsActions = slice.actions;
export const tacticBoardsReducer = slice.reducer;
