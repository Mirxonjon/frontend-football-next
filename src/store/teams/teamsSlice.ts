import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import FT_API from "../../api/api";

export type PlayerGoal = { id: string; text: string; done?: boolean; date: string };

export type Player = {
  id: number;
  teamId: number;
  name: string;
  number: number | null;
  position?: string | null;
  birthDate?: string | null;
  foot?: string | null;
  parentName?: string | null;
  parentPhone?: string | null;
  medical?: string | null;
  note?: string | null;
  goals?: PlayerGoal[] | null;
  /** small compressed JPEG data-URL (PF-style) */
  photo?: string | null;
  /** birth year fallback when full date is unknown */
  born?: number | null;
  school?: string | null;
  phone?: string | null;
  position2?: string | null;
  joined?: string | null;
  emergency?: string | null;
};

export type PlayerEvalRow = {
  id: number;
  playerId: number;
  date: string;
  tests?: Record<string, number> | null;
  marks?: Record<string, number> | null;
  note?: string | null;
};

export type Team = {
  id: number;
  name: string;
  ageCategoryId: number | null;
  ageCategory?: { id: number; titleUz: string; titleRu: string } | null;
  players?: Player[];
  _count?: { players: number };
  createdAt: string;
  updatedAt: string;
};

/** PF AttWhy: 'late' with present=true; 'ill' | 'inj' | 'exc' with present=false. */
export type AttWhy = "late" | "ill" | "inj" | "exc" | null;

export type AttendanceRow = {
  playerId: number;
  name: string;
  number: number | null;
  position?: string | null;
  present: boolean;
  why?: AttWhy;
  /** nothing recorded yet for this player on this date */
  unmarked?: boolean;
};

export type Attendance = { date: string; players: AttendanceRow[] };

export type AttendanceLogRow = {
  date: string;
  came: number;
  late: number;
  absent: number;
  excused: number;
};

type TeamsState = {
  list: Team[];
  listLoading: boolean;
  listError: string;
  current: Team | null;
  currentLoading: boolean;
  attendance: Attendance | null;
  attendanceLoading: boolean;
  saving: boolean;
  /** current team's assessments, oldest first */
  evals: PlayerEvalRow[];
  evalsLoading: boolean;
  attendanceLog: AttendanceLogRow[];
  attendanceLogLoading: boolean;
};

const unwrap = (raw: any) => raw?.data ?? raw;

export const fetchTeams = createAsyncThunk<Team[], void, { rejectValue: string }>(
  "teams/fetchList",
  async (_, { rejectWithValue }) => {
    try {
      const res = await FT_API.get("/me/teams");
      return (unwrap(res.data) ?? []) as Team[];
    } catch (err: any) {
      return rejectWithValue(
        err?.response?.data?.message || err?.message || "Failed to load teams"
      );
    }
  }
);

export const fetchTeamById = createAsyncThunk<
  Team,
  number | string,
  { rejectValue: string }
>("teams/fetchById", async (id, { rejectWithValue }) => {
  try {
    const res = await FT_API.get(`/me/teams/${id}`);
    return unwrap(res.data) as Team;
  } catch (err: any) {
    return rejectWithValue(err?.message || "Failed to load team");
  }
});

export const createTeam = createAsyncThunk<
  Team,
  { name: string; ageCategoryId?: number | null },
  { rejectValue: string }
>("teams/create", async (body, { rejectWithValue }) => {
  try {
    const res = await FT_API.post("/me/teams", body);
    return unwrap(res.data) as Team;
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || err?.message || "Failed to create team"
    );
  }
});

export const deleteTeam = createAsyncThunk<number, number, { rejectValue: string }>(
  "teams/delete",
  async (id, { rejectWithValue }) => {
    try {
      await FT_API.delete(`/me/teams/${id}`);
      return id;
    } catch (err: any) {
      return rejectWithValue(err?.message || "Failed to delete team");
    }
  }
);

export const addPlayer = createAsyncThunk<
  Player,
  { teamId: number; name: string } & Partial<Omit<Player, "id" | "teamId" | "name">>,
  { rejectValue: string }
>("teams/addPlayer", async ({ teamId, ...body }, { rejectWithValue }) => {
  try {
    const res = await FT_API.post(`/me/teams/${teamId}/players`, body);
    return unwrap(res.data) as Player;
  } catch (err: any) {
    return rejectWithValue(err?.message || "Failed to add player");
  }
});

export const removePlayer = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>("teams/removePlayer", async (playerId, { rejectWithValue }) => {
  try {
    await FT_API.delete(`/me/players/${playerId}`);
    return playerId;
  } catch (err: any) {
    return rejectWithValue(err?.message || "Failed to remove player");
  }
});

export const updatePlayer = createAsyncThunk<
  Player,
  { id: number } & Partial<Omit<Player, "id">>,
  { rejectValue: string }
>("teams/updatePlayer", async ({ id, ...body }, { rejectWithValue }) => {
  try {
    const res = await FT_API.patch(`/me/players/${id}`, body);
    return unwrap(res.data) as Player;
  } catch (err: any) {
    return rejectWithValue(err?.message || "Failed to update player");
  }
});

// ── Development evals (Rivojlanish) ──────────────────────────────────────
export const fetchTeamEvals = createAsyncThunk<
  PlayerEvalRow[],
  number,
  { rejectValue: string }
>("teams/fetchTeamEvals", async (teamId, { rejectWithValue }) => {
  try {
    const res = await FT_API.get(`/me/teams/${teamId}/evals`);
    return (unwrap(res.data) ?? []) as PlayerEvalRow[];
  } catch (err: any) {
    return rejectWithValue(err?.message || "Failed to load evals");
  }
});

export const upsertPlayerEval = createAsyncThunk<
  PlayerEvalRow,
  { playerId: number; date: string; tests?: Record<string, number>; marks?: Record<string, number>; note?: string },
  { rejectValue: string }
>("teams/upsertPlayerEval", async ({ playerId, ...body }, { rejectWithValue }) => {
  try {
    const res = await FT_API.put(`/me/players/${playerId}/evals`, body);
    return unwrap(res.data) as PlayerEvalRow;
  } catch (err: any) {
    return rejectWithValue(err?.message || "Failed to save eval");
  }
});

export const fetchAttendance = createAsyncThunk<
  Attendance,
  { teamId: number; date: string },
  { rejectValue: string }
>("teams/fetchAttendance", async ({ teamId, date }, { rejectWithValue }) => {
  try {
    const res = await FT_API.get(`/me/teams/${teamId}/attendance`, {
      params: { date },
    });
    return unwrap(res.data) as Attendance;
  } catch (err: any) {
    return rejectWithValue(err?.message || "Failed to load attendance");
  }
});

export const fetchAttendanceLog = createAsyncThunk<
  AttendanceLogRow[],
  number,
  { rejectValue: string }
>("teams/fetchAttendanceLog", async (teamId, { rejectWithValue }) => {
  try {
    const res = await FT_API.get(`/me/teams/${teamId}/attendance-log`);
    return (unwrap(res.data) ?? []) as AttendanceLogRow[];
  } catch (err: any) {
    return rejectWithValue(err?.message || "Failed to load log");
  }
});

export const saveAttendance = createAsyncThunk<
  Attendance,
  { teamId: number; date: string; records: { playerId: number; present: boolean; why?: string }[] },
  { rejectValue: string }
>("teams/saveAttendance", async ({ teamId, ...body }, { rejectWithValue }) => {
  try {
    const res = await FT_API.put(`/me/teams/${teamId}/attendance`, body);
    return unwrap(res.data) as Attendance;
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || err?.message || "Failed to save attendance"
    );
  }
});

const initialState: TeamsState = {
  list: [],
  listLoading: false,
  listError: "",
  current: null,
  currentLoading: false,
  attendance: null,
  attendanceLoading: false,
  saving: false,
  evals: [],
  evalsLoading: false,
  attendanceLog: [],
  attendanceLogLoading: false,
};

const slice = createSlice({
  name: "teams",
  initialState,
  reducers: {
    /** Set a player's local attendance status before saving.
     *  status: 'came' | 'late' | 'absent' | 'ill' | 'inj' | 'exc' */
    setLocalStatus: (
      state,
      action: { payload: { playerId: number; status: string } }
    ) => {
      if (!state.attendance) return;
      const row = state.attendance.players.find(
        (p) => p.playerId === action.payload.playerId
      );
      if (!row) return;
      const st = action.payload.status;
      row.unmarked = false;
      if (st === "came") {
        row.present = true;
        row.why = null;
      } else if (st === "late") {
        row.present = true;
        row.why = "late";
      } else if (st === "absent") {
        row.present = false;
        row.why = null;
      } else {
        row.present = false;
        row.why = st as AttWhy;
      }
    },
    /** PF "Hammasi keldi": everyone not yet excused/absent-with-reason becomes present. */
    allCame: (state) => {
      if (!state.attendance) return;
      for (const row of state.attendance.players) {
        if (row.unmarked || (!row.present && !row.why)) {
          row.present = true;
          row.why = null;
          row.unmarked = false;
        }
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTeams.pending, (state) => {
        state.listLoading = true;
        state.listError = "";
      })
      .addCase(fetchTeams.fulfilled, (state, action) => {
        state.listLoading = false;
        state.list = action.payload;
      })
      .addCase(fetchTeams.rejected, (state, action) => {
        state.listLoading = false;
        state.listError = action.payload || "Error";
      })
      .addCase(fetchTeamById.pending, (state) => {
        state.currentLoading = true;
      })
      .addCase(fetchTeamById.fulfilled, (state, action) => {
        state.currentLoading = false;
        state.current = action.payload;
      })
      .addCase(fetchTeamById.rejected, (state) => {
        state.currentLoading = false;
      })
      .addCase(createTeam.fulfilled, (state, action) => {
        state.list.unshift(action.payload);
      })
      .addCase(deleteTeam.fulfilled, (state, action) => {
        state.list = state.list.filter((x) => x.id !== action.payload);
        if (state.current?.id === action.payload) state.current = null;
      })
      .addCase(addPlayer.fulfilled, (state, action) => {
        if (state.current && state.current.id === action.payload.teamId) {
          state.current.players = [
            ...(state.current.players ?? []),
            action.payload,
          ];
        }
      })
      .addCase(removePlayer.fulfilled, (state, action) => {
        if (state.current?.players) {
          state.current.players = state.current.players.filter(
            (p) => p.id !== action.payload
          );
        }
      })
      .addCase(fetchAttendance.pending, (state) => {
        state.attendanceLoading = true;
      })
      .addCase(fetchAttendance.fulfilled, (state, action) => {
        state.attendanceLoading = false;
        state.attendance = action.payload;
      })
      .addCase(fetchAttendance.rejected, (state) => {
        state.attendanceLoading = false;
      })
      .addCase(saveAttendance.pending, (state) => {
        state.saving = true;
      })
      .addCase(saveAttendance.fulfilled, (state, action) => {
        state.saving = false;
        state.attendance = action.payload;
      })
      .addCase(saveAttendance.rejected, (state) => {
        state.saving = false;
      })
      .addCase(updatePlayer.fulfilled, (state, action) => {
        if (state.current?.players) {
          // moved to another team → drop from this team's list
          if (action.payload.teamId !== state.current.id) {
            state.current.players = state.current.players.filter(
              (p) => p.id !== action.payload.id
            );
            return;
          }
          const i = state.current.players.findIndex(
            (p) => p.id === action.payload.id
          );
          if (i >= 0) state.current.players[i] = action.payload;
        }
      })
      .addCase(fetchTeamEvals.pending, (state) => {
        state.evalsLoading = true;
      })
      .addCase(fetchTeamEvals.fulfilled, (state, action) => {
        state.evalsLoading = false;
        state.evals = action.payload;
      })
      .addCase(fetchTeamEvals.rejected, (state) => {
        state.evalsLoading = false;
      })
      .addCase(fetchAttendanceLog.pending, (state) => {
        state.attendanceLogLoading = true;
      })
      .addCase(fetchAttendanceLog.fulfilled, (state, action) => {
        state.attendanceLogLoading = false;
        state.attendanceLog = action.payload;
      })
      .addCase(fetchAttendanceLog.rejected, (state) => {
        state.attendanceLogLoading = false;
      })
      .addCase(upsertPlayerEval.fulfilled, (state, action) => {
        const row = action.payload;
        const key = (e: PlayerEvalRow) =>
          `${e.playerId}_${String(e.date).slice(0, 10)}`;
        const i = state.evals.findIndex((e) => key(e) === key(row));
        if (i >= 0) state.evals[i] = row;
        else state.evals.push(row);
      });
  },
});

export const teamsActions = slice.actions;
export const teamsReducer = slice.reducer;
